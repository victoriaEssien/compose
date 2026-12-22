import { zipSync } from "fflate";

import { currentUserId } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { ExportError, exportSlides } from "@/server/export-slides";
import { markExported } from "@/server/posts";
import { loadRenderablePost, parseFormat } from "@/server/render/post";
import { slidePng } from "@/server/render/slide";
import { loadSlidePost, type SlidePost } from "@/server/slide-posts";
import { hasPlaceholderHandle } from "@/types/brand";

function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "post"
  );
}

export const maxDuration = 120;

/**
 * A v2 post (spec 11): every slide as a numbered ZIP, or `?slide=n` (from 1) for one PNG.
 * Checks never block a download; the export page shows them first.
 */
async function exportSlidePost(request: Request, userId: string, post: SlidePost) {
  const param = new URL(request.url).searchParams.get("slide");
  const only = param === null ? undefined : Number(param) - 1;
  if (
    only !== undefined &&
    !(Number.isInteger(only) && only >= 0 && only < post.document.slides.length)
  ) {
    return new Response("No such slide.", { status: 400 });
  }

  let images;
  try {
    images = await exportSlides(userId, post, await loadSlideTheme(userId), only);
  } catch (error) {
    if (error instanceof ExportError) return new Response(error.message, { status: error.status });
    throw error;
  }
  await markExported(userId, post.id);

  const name = slugify(post.title);
  const file = (index: number) => `${name}-${String(index + 1).padStart(2, "0")}.png`;
  if (only !== undefined) {
    return new Response(new Uint8Array(images[0].png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${file(only)}"`,
      },
    });
  }
  const files = Object.fromEntries(
    images.map((image) => [file(image.index), new Uint8Array(image.png)]),
  );
  return new Response(zipSync(files, { level: 0 }) as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${name}.zip"`,
    },
  });
}

export async function GET(request: Request, { params }: { params: Promise<{ postId: string }> }) {
  const userId = await currentUserId();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const { postId } = await params;
  const slidePost = await loadSlidePost(userId, postId);
  if (slidePost) return exportSlidePost(request, userId, slidePost);

  const found = await loadRenderablePost(userId, postId);
  if (!found) return new Response("Not found", { status: 404 });

  // Refusing the download beats handing over PNGs signed @yourhandle, which
  // cannot be fixed without regenerating every file.
  if (hasPlaceholderHandle(found.brand)) {
    return new Response("Set your handle in the Brand Kit before exporting.", { status: 409 });
  }

  const format = parseFormat(new URL(request.url).searchParams.get("format"));

  const rendered = await Promise.all(
    found.inputs.map(async (input) => {
      const response = await slidePng(
        input,
        found.brand,
        format,
        found.inputs.length,
        found.assetUrls,
      );
      return new Uint8Array(await response.arrayBuffer());
    }),
  );

  await markExported(userId, postId);

  const name = slugify(found.post.title);
  const files = Object.fromEntries(
    rendered.map((bytes, index) => [`${name}-${String(index + 1).padStart(2, "0")}.png`, bytes]),
  );

  return new Response(zipSync(files, { level: 0 }) as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${name}.zip"`,
    },
  });
}
