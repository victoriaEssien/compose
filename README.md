# Compose

Pick a template, paste your notes and drop in your photos. Compose puts every word where it belongs, exactly as you wrote it, and you edit the finished post right on the slide before you export. No design skills, no AI rewrites, no AI images.

- Product spec: [`docs/spec.md`](docs/spec.md)
- Build plan: [`tasks.md`](tasks.md)
- Conventions: [`AGENTS.md`](AGENTS.md)

## Stack

Next.js 15, TypeScript, Tailwind CSS v4, shadcn/ui, PostgreSQL + Drizzle, Better Auth, OpenAI, Vercel Blob, Vercel.

## Getting started

Requires Node 20+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm db:migrate              # once the schema exists
pnpm dev
```

Open http://localhost:3000.

## Deploying

Vercel runs `pnpm vercel-build`, which applies pending Drizzle migrations before
building. A failed migration fails the deploy, so broken schema never ships.

Note that preview deployments run it too. Point the Preview environment at its own
Neon branch, or a preview build will migrate whatever database its
`DATABASE_URL` names.

Environment variables, split by how they should be stored:

| Variable                | Kind   | Notes                                                        |
| ----------------------- | ------ | ------------------------------------------------------------ |
| `DATABASE_URL`          | secret | Neon connection string                                       |
| `BETTER_AUTH_SECRET`    | secret | Signs session cookies. Use a different value per environment |
| `ANTHROPIC_API_KEY`     | secret | Placement runs on Claude when this is set                    |
| `OPENAI_API_KEY`        | secret | Placement fallback                                           |
| `BLOB_READ_WRITE_TOKEN` | secret | Injected automatically when the Blob store is connected      |
| `GOOGLE_CLIENT_ID`      | config | Google sign-in, the only way in                              |
| `GOOGLE_CLIENT_SECRET`  | secret | Google sign-in                                               |
| `NEXT_PUBLIC_APP_URL`   | config | Compiled into the browser bundle, so never a secret          |
| `BETTER_AUTH_URL`       | config | The deployed origin                                          |
| `OPENAI_MODEL`          | config |                                                              |
| `ANTHROPIC_MODEL`       | config | Defaults to `claude-opus-5-6`                                |
| `PLACEMENT_PROVIDER`    | config | `anthropic` or `openai`, to override the choice by key       |

`BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` must both point at the deployed origin.

Sign-in is Google only. Create a Web application OAuth client in the Google Cloud console
(APIs & Services, Credentials) and add `<BETTER_AUTH_URL>/api/auth/callback/google` as an
authorised redirect URI for every environment, `http://localhost:3000` included. Google
accepts only exact redirect URIs, so a preview deployment on a generated hostname cannot
sign in unless its URI is added too. Accounts made with a password before Google sign-in
link to the Google account with the same email address on first sign-in.

## Scripts

| Script                   | What it does                                                      |
| ------------------------ | ----------------------------------------------------------------- |
| `pnpm dev`               | Start the dev server                                              |
| `pnpm build`             | Production build                                                  |
| `pnpm typecheck`         | TypeScript check                                                  |
| `pnpm lint`              | ESLint                                                            |
| `pnpm test`              | Vitest                                                            |
| `pnpm format`            | Prettier                                                          |
| `pnpm slides`            | Render every sample and local fixture post to PNGs and check them |
| `pnpm landing-images`    | Re-render the slide pictures on the landing and sign-in pages     |
| `pnpm compare-placement` | Place the local B&SB notes with each AI model and compare (paid)  |
| `pnpm slot-capacity`     | Measure how much text every template slot holds in real renders   |
| `pnpm screenshots <url>` | Compare a deployment's slides with the screenshot baselines       |
| `pnpm db:generate`       | Generate a migration from the schema                              |
| `pnpm db:migrate`        | Apply migrations                                                  |
| `pnpm db:studio`         | Open Drizzle Studio                                               |
