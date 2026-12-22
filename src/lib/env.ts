/**
 * Typed environment access.
 *
 * Validated lazily on first use so `next build` and tooling can run without a
 * full .env.local. Server-only: never import this from a client component.
 */
import "server-only";
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default("gpt-5.1"),
  // Placement runs on Claude when this key is set, unless PLACEMENT_PROVIDER says otherwise.
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  ANTHROPIC_MODEL: z.string().default("claude-opus-5-6"),
  PLACEMENT_PROVIDER: z.enum(["anthropic", "openai"]).optional(),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  // Google sign-in, the only way in. Optional so tooling and tests run without them; the sign-in
  // page says so plainly when they are missing.
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  // "1" on Vercel, where export uses the serverless Chromium build instead of an installed Chrome.
  VERCEL: z.string().optional(),
  // Set by Vercel, hostname only. Used to trust the origin a deployment is served from.
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
  VERCEL_URL: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

export function env(): Env {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}
