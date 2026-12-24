// What the screenshot tests draw: every slide of every committed sample post, in the made-up theme,
// compared on Vercel with `screenshots.json` by `pnpm screenshots`.

import type { PostData } from "./contract";
import { samples } from "./samples";

export type Shot = { name: string; post: PostData; index: number };

export const shots: Shot[] = samples.flatMap(({ name, post }) =>
  post.slides.map((_, index) => ({ name: `${name}-${index + 1}`, post, index })),
);
