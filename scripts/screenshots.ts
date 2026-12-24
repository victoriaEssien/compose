// Screenshot tests: compares the slides a Vercel deployment draws with the committed baselines in
// src/slides/screenshots.json. Baselines always come from Vercel, never from this machine, because
// glyph smoothing differs by OS. CI runs this on every deployment (.github/workflows/screenshots.yml).
//
//   pnpm screenshots <deployment-url>            check, and save pictures of what changed
//   pnpm screenshots <deployment-url> --update   take that deployment's pictures as the baselines
//
// For each changed slide, out/screenshots/ gets the deployment's picture and, from the latest
// production deployment, the picture it had before, with out/screenshots/index.html to compare them.

import { execFileSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

type Drawn = { browser: string; shots: { name: string; sha256: string; problems: string[] }[] };
type Baselines = { browser: string; shots: Record<string, string> };

const BASELINES = path.join(process.cwd(), "src", "slides", "screenshots.json");
const OUT = path.join(process.cwd(), "out", "screenshots");

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(300_000) });
  if (!response.ok) throw new Error(`${url}: ${response.status} ${await response.text()}`);
  return (await response.json()) as T;
}

async function getPng(base: string, name: string): Promise<Buffer> {
  const url = `${base}/api/screenshots?shot=${encodeURIComponent(name)}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** owner/name of this repository, from CI or from the origin remote. */
function repository(): string | null {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  try {
    const origin = execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" });
    return origin.match(/github\.com[:/]([^/]+\/[^/.\s]+)/)?.[1] ?? null;
  } catch {
    return null;
  }
}

/** The address of the newest production deployment that went live, from GitHub's deployments. */
async function production(): Promise<string | null> {
  const repo = repository();
  if (!repo) return null;
  const headers: Record<string, string> = { accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const deployments = await getJson<{ statuses_url: string }[]>(
      `https://api.github.com/repos/${repo}/deployments?environment=Production&per_page=5`,
      { headers },
    );
    for (const deployment of deployments) {
      const statuses = await getJson<{ state: string; environment_url?: string }[]>(
        deployment.statuses_url,
        { headers },
      );
      const live = statuses.find((s) => s.state === "success" && s.environment_url);
      if (live) return live.environment_url!.replace(/\/$/, "");
    }
  } catch (error) {
    console.warn(`Could not find the production deployment: ${(error as Error).message}`);
  }
  return null;
}

async function readBaselines(): Promise<Baselines | null> {
  try {
    return JSON.parse(await readFile(BASELINES, "utf8")) as Baselines;
  } catch {
    return null;
  }
}

function page(rows: { name: string; before: boolean }[]): string {
  const cells = rows
    .map(
      ({ name, before }) => `<section><h2>${name}</h2><div class="row">
  <figure>${before ? `<img src="${name}.before.png">` : "<p>New</p>"}<figcaption>Before</figcaption></figure>
  <figure><img src="${name}.after.png"><figcaption>After</figcaption></figure>
  ${before ? `<figure><div class="stack"><img src="${name}.before.png"><img src="${name}.after.png"></div><figcaption>Difference (black is unchanged)</figcaption></figure>` : ""}
</div></section>`,
    )
    .join("\n");
  return `<!doctype html><meta charset="utf-8"><title>Screenshot changes</title>
<style>
  body { font: 14px system-ui, sans-serif; margin: 24px; background: #efeeea; color: #17161a; }
  .row { display: flex; gap: 16px; flex-wrap: wrap; }
  figure { margin: 0; width: 360px; }
  img { display: block; width: 100%; border: 1px solid #0002; }
  .stack { position: relative; }
  .stack img + img { position: absolute; inset: 0; mix-blend-mode: difference; }
  figcaption { margin-top: 6px; color: #5b5a60; }
</style>
<h1>Screenshot changes</h1>
${cells}`;
}

async function main() {
  const args = process.argv.slice(2);
  const update = args.includes("--update");
  const target = args.find((a) => !a.startsWith("--"))?.replace(/\/$/, "");
  if (!target) {
    console.error("Usage: pnpm screenshots <deployment-url> [--update]");
    process.exit(2);
  }

  console.log(
    `Drawing the screenshot tests on ${target} (about a minute when nothing is cached)...`,
  );
  const drawn = await getJson<Drawn>(`${target}/api/screenshots`);
  console.log(`${drawn.shots.length} slides, ${drawn.browser}.`);

  const broken = drawn.shots.filter((s) => s.problems.length);
  for (const shot of broken)
    console.error(`${shot.name} did not render cleanly: ${shot.problems.join("; ")}`);
  if (broken.length) process.exit(1);

  if (update) {
    const baselines: Baselines = {
      browser: drawn.browser,
      shots: Object.fromEntries(drawn.shots.map((s) => [s.name, s.sha256])),
    };
    await writeFile(BASELINES, JSON.stringify(baselines, null, 2) + "\n");
    console.log(`Baselines updated: ${path.relative(process.cwd(), BASELINES)}`);
    return;
  }

  const baselines = await readBaselines();
  if (!baselines) {
    console.error(`No baselines yet. Run: pnpm screenshots ${target} --update`);
    process.exit(1);
  }
  if (baselines.browser !== drawn.browser) {
    console.log(
      `Chrome changed from ${baselines.browser} to ${drawn.browser}: expect most slides to differ.`,
    );
  }

  const changed = drawn.shots.filter(
    (s) => s.name in baselines.shots && baselines.shots[s.name] !== s.sha256,
  );
  const added = drawn.shots.filter((s) => !(s.name in baselines.shots));
  const gone = Object.keys(baselines.shots).filter(
    (name) => !drawn.shots.some((s) => s.name === name),
  );

  if (!changed.length && !added.length && !gone.length) {
    console.log("Every slide matches its baseline.");
    return;
  }

  for (const s of changed) console.log(`changed: ${s.name}`);
  for (const s of added) console.log(`new:     ${s.name}`);
  for (const name of gone) console.log(`gone:    ${name}`);

  // Before pictures come from production, and only where production still draws the baseline.
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  const live = changed.length ? await production() : null;
  const liveDrawn =
    live && live !== target
      ? await getJson<Drawn>(`${live}/api/screenshots`).catch(() => null)
      : null;
  const rows = [];
  for (const shot of [...changed, ...added]) {
    await writeFile(path.join(OUT, `${shot.name}.after.png`), await getPng(target, shot.name));
    const base = baselines.shots[shot.name];
    const before = Boolean(
      base && liveDrawn?.shots.some((s) => s.name === shot.name && s.sha256 === base),
    );
    if (before)
      await writeFile(path.join(OUT, `${shot.name}.before.png`), await getPng(live!, shot.name));
    rows.push({ name: shot.name, before });
  }
  await writeFile(path.join(OUT, "index.html"), page(rows));

  console.log(`\nPictures: ${path.relative(process.cwd(), path.join(OUT, "index.html"))}`);
  console.log(`If the changes are intended, run: pnpm screenshots ${target} --update`);
  process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
