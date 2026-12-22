// Exports a v2 post (spec 11): every slide as a numbered ZIP, or `?slide=n` (from 1) for one PNG.
// Answers `{ url, name }`: the file is saved to Blob (saveExport) and downloaded from there.
// A Pages Router route on purpose: export builds each slide's HTML with react-dom/server, which
// App Router route handlers refuse to import.
import { zipSync } from "fflate";
import type { NextApiRequest, NextApiResponse } from "next";

import { auth } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { ExportError, exportSlides } from "@/server/export-slides";
import { markExported } from "@/server/posts";
import { loadSlidePost } from "@/server/slide-posts";
import { saveExport } from "@/server/storage/blob";

export const config = { maxDuration: 120 };

function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "post"
  );
}

function requestHeaders(req: NextApiRequest) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((v) => headers.append(name, v));
    else if (value !== undefined) headers.set(name, value);
  }
  return headers;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).send("Method not allowed");
  const session = await auth.api.getSession({ headers: requestHeaders(req) });
  const userId = session?.user.id;
  if (!userId) return res.status(401).send("Unauthorized");

  const post = await loadSlidePost(userId, String(req.query.postId));
  if (!post) return res.status(404).send("Not found");

  const param = req.query.slide;
  const only = typeof param === "string" ? Number(param) - 1 : undefined;
  if (
    only !== undefined &&
    !(Number.isInteger(only) && only >= 0 && only < post.document.slides.length)
  ) {
    return res.status(400).send("No such slide.");
  }

  let images;
  try {
    images = await exportSlides(userId, post, await loadSlideTheme(userId), only);
  } catch (error) {
    if (error instanceof ExportError) return res.status(error.status).send(error.message);
    throw error;
  }
  const slug = slugify(post.title);
  const file = (index: number) => `${slug}-${String(index + 1).padStart(2, "0")}.png`;
  const [name, bytes, type] =
    only !== undefined
      ? [file(only), new Uint8Array(images[0].png), "image/png"]
      : [
          `${slug}.zip`,
          zipSync(Object.fromEntries(images.map((i) => [file(i.index), new Uint8Array(i.png)])), {
            level: 0,
          }),
          "application/zip",
        ];
  const url = await saveExport(userId, post.id, name, bytes, type);
  await markExported(userId, post.id);
  return res.status(200).json({ url, name });
}
