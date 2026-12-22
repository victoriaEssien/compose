/** Claude, through Anthropic's SDK. Structured output is held to the JSON schema by the API. */
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaJSONSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/beta/json-schema";

import { env } from "@/lib/env";
import type { AiProvider } from "./provider";
import { AiError } from "./structured";

let client: Anthropic | undefined;

function anthropic() {
  if (!client) client = new Anthropic({ apiKey: env().ANTHROPIC_API_KEY });
  return client;
}

type ObjectSchema = Parameters<typeof betaJSONSchemaOutputFormat>[0];

export function anthropicProvider(): AiProvider {
  return {
    async generateJson({ name, system, user, jsonSchema, images = [] }) {
      const content: Anthropic.Beta.BetaContentBlockParam[] = [
        ...images.flatMap((image): Anthropic.Beta.BetaContentBlockParam[] => [
          { type: "text", text: image.label },
          { type: "image", source: { type: "url", url: image.url } },
        ]),
        { type: "text", text: user },
      ];
      const started = Date.now();

      const response = await anthropic().beta.messages.create({
        model: env().ANTHROPIC_MODEL,
        max_tokens: 16000,
        // If the model declines on policy grounds, the API retries on its default fallback model
        // inside the same call.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system,
        messages: [{ role: "user", content }],
        output_config: {
          effort: "medium",
          format: betaJSONSchemaOutputFormat(jsonSchema as ObjectSchema),
        },
      });

      const { usage } = response;
      console.info(
        `[ai] ${name} ${response.model} in=${usage.input_tokens} out=${usage.output_tokens} ${Date.now() - started}ms stop=${response.stop_reason}`,
      );

      if (response.stop_reason === "refusal") {
        throw new AiError(name, "the model declined this request");
      }
      // Cut short, or the output never matched the schema: discard it. Returning nothing lets the
      // caller's retry ask again.
      if (response.stop_reason !== "end_turn") return "";

      const text = response.content.findLast((block) => block.type === "text");
      if (!text || text.type !== "text") throw new AiError(name, "the model returned no content");
      return text.text;
    },
  };
}

/** The provider placement uses: Claude when its key is set, unless told otherwise. */
export function placementProviderName(): "anthropic" | "openai" {
  const { PLACEMENT_PROVIDER, ANTHROPIC_API_KEY } = env();
  return PLACEMENT_PROVIDER ?? (ANTHROPIC_API_KEY ? "anthropic" : "openai");
}
