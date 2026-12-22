// Photos are resized in the browser before upload (spec 5): a phone photo is often 4000px and
// several MB, and a slide is 1080px wide. Twice that keeps a full-width photo sharp.

const LONGEST_EDGE = 2160;

export type Prepared = { file: File; width: number; height: number };

/** The photo at most 2160px on its longest edge, as JPEG unless it may be transparent. */
export async function prepareImage(file: File): Promise<Prepared> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const scale = Math.min(1, LONGEST_EDGE / Math.max(width, height));
  // Anything else the browser can decode (HEIC on Safari, GIF, AVIF) is redrawn as JPEG or PNG,
  // which is all storage accepts.
  const plain = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (plain && scale === 1 && file.size < 1.5 * 1024 * 1024) {
    bitmap.close();
    return { file, width, height };
  }

  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const transparent = file.type === "image/png" || file.type === "image/webp";
  const type = transparent ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not read that image"))),
      type,
      0.9,
    ),
  );
  const name = file.name.replace(/\.[^.]+$/, "") + (type === "image/png" ? ".png" : ".jpg");
  return { file: new File([blob], name, { type }), width: w, height: h };
}
