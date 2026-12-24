// What the screenshot tests draw: every slide of every committed sample post, in the made-up
// theme. Their pictures are drawn on Vercel and compared with `screenshots.json` by
// `pnpm screenshots`, so a change that moves or restyles a slide never goes unnoticed.

import type { PostData } from "./contract";
import { samples } from "./samples";

export type Shot = { name: string; post: PostData; index: number };

export const shots: Shot[] = samples.flatMap(({ name, post }) =>
  post.slides.map((_, index) => ({ name: `${name}-${index + 1}`, post, index })),
);
