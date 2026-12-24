// Placement head-to-head (tasks.md, Phase 16): the worked examples through each model, scored on
// word-for-word placement, valid output, speed and tokens.
//
//   pnpm compare-placement              every model, every example, once each
//   pnpm compare-placement pin sonnet   only examples and models whose names contain those words
//
// Costs money: each model places each example once, twice when it retries. Reads the notes from
// fixtures/bsb/notes/<example>.txt, the covers from fixtures/bsb/covers/ and the expected posts
// from fixtures/bsb/<example>.json. All gitignored: the repo is public. Photos go to the models as
// inline images, so nothing is uploaded. Writes out/placement/report.md.

import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import Anthropic from "@anthropic-ai/sdk";
import { betaJSONSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/beta/json-schema";
import OpenAI from "openai";

import type { AiProvider, JsonRequest } from "../src/server/ai/provider";
import type { PlacementPhoto } from "../src/placement/schema";
import { type PostData, postDataSchema } from "../src/slides/contract";
import { latestTemplate } from "../src/slides/registry";

process.loadEnvFile(".env.local");

const ROOT = process.cwd();
const BSB = path.join(ROOT, "fixtures", "bsb");

type Usage = {
  model: string;
  input: number;
  output: number;
  ms: number;
  stop: string;
  why: string;
};

/** Which attempt a request was, from the feedback placement and structured output add to it. */
function why(user: string) {
  const schema = user.match(/Your previous answer was rejected because ([^\n]*)/);
  if (schema) return `schema retry (${schema[1]!.slice(0, 160)})`;
  const placed = user.match(/had these problems, so those pieces were left out:\n((?:- .*\n?)+)/);
  if (placed) return `placement retry (${placed[1]!.trim().replace(/\n/g, "; ").slice(0, 240)})`;
  return "first";
}

type Contender = {
  name: string;
  /** Dollars per million input and output tokens, when known. */
  price?: { input: number; output: number };
  provider: (log: Usage[]) => AiProvider;
};

const media = (file: string) =>
  file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : "image/jpeg";

async function inline(file: string) {
  return { type: media(file), data: (await readFile(file)).toString("base64") };
}

/** The same request as src/server/ai/anthropic.ts, with the photos inline instead of by URL. */
function claude(model: string): (log: Usage[]) => AiProvider {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return (log) => ({
    async generateJson({ system, user, jsonSchema, images = [] }: JsonRequest) {
      const content: Anthropic.Beta.BetaContentBlockParam[] = [];
      for (const image of images) {
        const { type, data } = await inline(image.url);
        content.push({ type: "text", text: image.label });
        content.push({
          type: "image",
          source: { type: "base64", media_type: type as "image/jpeg", data },
        });
      }
      content.push({ type: "text", text: user });
      const started = Date.now();
      const response = await client.beta.messages.create({
        model,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system,
        messages: [{ role: "user", content }],
        output_config: {
          effort: "medium",
          format: betaJSONSchemaOutputFormat(
            jsonSchema as Parameters<typeof betaJSONSchemaOutputFormat>[0],
          ),
        },
      });
      log.push({
        model: response.model,
        input: response.usage.input_tokens,
        output: response.usage.output_tokens,
        ms: Date.now() - started,
        stop: String(response.stop_reason),
        why: why(user),
      });
      if (response.stop_reason === "refusal") throw new Error("the model declined this request");
      if (response.stop_reason !== "end_turn") return "";
      const text = response.content.findLast((block) => block.type === "text");
      if (!text || text.type !== "text") throw new Error("the model returned no content");
      return text.text;
    },
  });
}

/** The same request as src/server/ai/openai.ts, with the photos as data URLs. */
function gpt(model: string): (log: Usage[]) => AiProvider {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return (log) => ({
    async generateJson({ name, system, user, jsonSchema, images = [] }: JsonRequest) {
      const parts: OpenAI.Chat.ChatCompletionContentPart[] = [];
      for (const image of images) {
        const { type, data } = await inline(image.url);
        parts.push({ type: "text", text: image.label });
        parts.push({
          type: "image_url",
          image_url: { url: `data:${type};base64,${data}`, detail: "auto" },
        });
      }
      parts.push({ type: "text", text: user });
      const started = Date.now();
      const completion = await client.chat.completions.create({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: parts },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: name.replace(/[^a-zA-Z0-9_-]/g, "_"),
            schema: jsonSchema,
            strict: false,
          },
        },
      });
      log.push({
        model: completion.model,
        input: completion.usage?.prompt_tokens ?? 0,
        output: completion.usage?.completion_tokens ?? 0,
        ms: Date.now() - started,
        stop: String(completion.choices[0]?.finish_reason),
        why: why(user),
      });
      const content = completion.choices[0]?.message.content;
      if (!content) throw new Error("the model returned no content");
      return content;
    },
  });
}

const contenders: Contender[] = [
  {
    name: "claude-opus-5-6",
    price: { input: 4, output: 20 },
    provider: claude("claude-opus-5-6"),
  },
  {
    name: "claude-sonnet-5-6",
    price: { input: 2, output: 10 },
    provider: claude("claude-sonnet-5-6"),
  },
  {
    name: process.env.OPENAI_MODEL ?? "gpt-5.1",
    provider: gpt(process.env.OPENAI_MODEL ?? "gpt-5.1"),
  },
];

type Example = { name: string; template: string; covers: string[] };

// Covers in an order unrelated to the notes, under neutral names, so matching them is the model's
// job and not the file names'.
const examples: Example[] = [
  {
    name: "four-books",
    template: "book-recap",
    covers: ["next-of-kin.jpg", "good-girls-guide.jpg", "saving-noah.jpg", "pretty-girls.jpg"],
  },
  { name: "pretty-girls-two-ways", template: "side-by-side", covers: ["pretty-girls.jpg"] },
  { name: "pin-board", template: "pin-board", covers: [] },
];

/** The slide a note item links to, for the report. */
const on = (at: { n: number } | null) => (at ? ` (slide ${at.n})` : "");

const plain = (text: string) =>
  text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .trim();

type Slots = PostData["slides"][number]["slots"];
const textOf = (slots: Slots, slot: string) =>
  typeof slots[slot] === "string" ? plain(slots[slot] as string) : undefined;
const photoOf = (slots: Slots, slot: string) => {
  const value = slots[slot];
  return typeof value === "object" ? path.basename(value.src) : undefined;
};

/** Slot by slot against the post as it was published. */
function compare(placed: PostData, expected: PostData) {
  const differences: string[] = [];
  let same = 0;
  let total = 0;
  const count = Math.max(placed.slides.length, expected.slides.length);
  for (let i = 0; i < count; i++) {
    const got = placed.slides[i];
    const want = expected.slides[i];
    if (!got || !want || got.kind !== want.kind) {
      differences.push(`slide ${i + 1}: ${got?.kind ?? "missing"} where ${want?.kind ?? "none"}`);
      continue;
    }
    const slots = new Set([...Object.keys(got.slots), ...Object.keys(want.slots)]);
    for (const slot of slots) {
      total++;
      const [a, b] =
        typeof want.slots[slot] === "object" || typeof got.slots[slot] === "object"
          ? [photoOf(got.slots, slot), photoOf(want.slots, slot)]
          : [textOf(got.slots, slot), textOf(want.slots, slot)];
      if (a === b) same++;
      else
        differences.push(
          `slide ${i + 1} ${slot}: ${JSON.stringify(a ?? null)}, published ${JSON.stringify(b ?? null)}`,
        );
    }
    for (const [option, choice] of Object.entries(want.options)) {
      total++;
      if (got.options[option] === choice) same++;
      else
        differences.push(`slide ${i + 1} ${option}: ${got.options[option]}, published ${choice}`);
    }
  }
  return { same, total, differences };
}

async function main() {
  const words = process.argv.slice(2).map((w) => w.toLowerCase());
  const pick = <T extends { name: string }>(list: T[]) => {
    const hits = list.filter((item) => words.some((w) => item.name.toLowerCase().includes(w)));
    return hits.length ? hits : list;
  };
  // The placement module reads env() for the note's model name and imports "server-only".
  const { placeNotes } = await import("../src/server/ai/place");

  const lines: string[] = ["# Placement head-to-head", "", `Run ${new Date().toISOString()}`, ""];
  const rows: string[] = [
    "| Example | Model | Matches published | Rejected | Calls | Input | Output | Seconds | Cost |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  const details: string[] = [];

  for (const example of pick(examples)) {
    const notesFile = path.join(BSB, "notes", `${example.name}.txt`);
    if (!existsSync(notesFile)) throw new Error(`missing ${notesFile}`);
    const notes = await readFile(notesFile, "utf8");
    const expected = postDataSchema.parse(
      JSON.parse(await readFile(path.join(BSB, `${example.name}.json`), "utf8")),
    );
    const template = latestTemplate(example.template)!;
    const photos: PlacementPhoto[] = example.covers.map((cover, i) => ({
      id: `p${i + 1}`,
      name: `photo-${i + 1}.jpg`,
      url: path.join(BSB, "covers", cover),
    }));

    for (const contender of pick(contenders)) {
      const log: Usage[] = [];
      const started = Date.now();
      process.stdout.write(`${example.name} / ${contender.name} ... `);
      try {
        const { post, note } = await placeNotes(
          { template, notes, photos },
          contender.provider(log),
        );
        const result = compare(post, expected);
        const input = log.reduce((n, u) => n + u.input, 0);
        const output = log.reduce((n, u) => n + u.output, 0);
        const cost = contender.price
          ? `$${((input * contender.price.input + output * contender.price.output) / 1e6).toFixed(3)}`
          : "tokens only";
        const seconds = ((Date.now() - started) / 1000).toFixed(1);
        console.log(`${result.same}/${result.total}, ${seconds}s`);
        rows.push(
          `| ${example.name} | ${contender.name} | ${result.same}/${result.total} | ${note.rejected.length} | ${log.length} | ${input} | ${output} | ${seconds} | ${cost} |`,
        );
        details.push(
          `## ${example.name}, ${contender.name}`,
          "",
          `Served by ${[...new Set(log.map((u) => u.model))].join(", ")}; stops: ${log.map((u) => u.stop).join(", ")}.`,
          "",
          ...log.map((u, i) => `Call ${i + 1}: ${u.why}, ${(u.ms / 1000).toFixed(1)}s.`),
          "",
          ...(result.differences.length
            ? ["Differences from the published post:", ...result.differences.map((d) => `- ${d}`)]
            : ["Same as the published post."]),
          "",
          ...(note.rejected.length
            ? [
                "Left out, not word for word:",
                ...note.rejected.map((r) => `- ${r.slot}: ${r.text}`),
              ]
            : []),
          ...(note.instructions.length
            ? [
                "Read as instructions:",
                ...note.instructions.map((i) => `- ${i.quote}: ${i.effect}${on(i.at)}`),
              ]
            : []),
          ...(note.leftovers.length
            ? ["Not placed:", ...note.leftovers.map((l) => `- ${l.text}${on(l.at)}`)]
            : []),
          ...(note.mismatches.length
            ? ["Mismatches:", ...note.mismatches.map((m) => `- ${m.text}${on(m.at)}`)]
            : []),
          ...(note.unusedPhotos.length ? [`Photos not used: ${note.unusedPhotos.join(", ")}`] : []),
          "",
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.log(`failed: ${message}`);
        rows.push(`| ${example.name} | ${contender.name} | failed | | ${log.length} | | | | |`);
        details.push(`## ${example.name}, ${contender.name}`, "", `Failed: ${message}`, "");
      }
    }
  }

  lines.push(...rows, "", ...details);
  const out = path.join(ROOT, "out", "placement");
  await mkdir(out, { recursive: true });
  await writeFile(path.join(out, "report.md"), lines.join("\n"));
  console.log(`\n${path.relative(ROOT, path.join(out, "report.md"))}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
