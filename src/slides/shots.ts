// What the screenshot tests draw (`pnpm screenshots`): every slide of every committed sample, in
// the made-up theme, and again in each other font set (all but the blank post), named after it.

import type { PostData } from "./contract";
import { samples } from "./samples";
import { fontSets, sampleTheme, type SlideTheme } from "./theme";

export type Shot = { name: string; post: PostData; index: number; theme: SlideTheme };

const [classic, ...others] = fontSets;

export const shots: Shot[] = [
  ...samples.flatMap(({ name, post }) =>
    post.slides.map((_, index) => ({
      name: `${name}-${index + 1}`,
      post,
      index,
      theme: { ...sampleTheme, fonts: classic.fonts },
    })),
  ),
  ...others.flatMap((set) =>
    samples
      .filter(({ name }) => !name.endsWith("-empty"))
      .flatMap(({ name, post }) =>
        post.slides.map((_, index) => ({
          name: `${set.id}-${name}-${index + 1}`,
          post,
          index,
          theme: { ...sampleTheme, fonts: set.fonts },
        })),
      ),
  ),
];
