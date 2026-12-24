// The screenshot tests' pictures, drawn by the same Chrome as export (pnpm screenshots).
//
// Public on purpose, so CI can reach any deployment without a secret: it draws only the made-up
// sample posts committed to this repository, never anyone's data. Every answer is the same for the
// life of a deployment, so the CDN keeps it and Chrome runs about once per answer. A request with
// any other parameters is a 404 before Chrome starts.
//
//   GET /api/screenshots              every shot's name, SHA-256 and render problems, as JSON
//   GET /api/screenshots?shot=<name>  that shot's PNG
import type { NextApiRequest, NextApiResponse } from "next";

import { drawShot, drawShots, ExportError } from "@/server/export-slides";
import { shots } from "@/slides/shots";

export const config = { maxDuration: 300 };

const CACHED = "public, max-age=0, s-maxage=31536000";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).setHeader("Allow", "GET").end();

  const params = Object.keys(req.query);
  const shot = req.query.shot;
  const listing = params.length === 0;
  const one = params.length === 1 && typeof shot === "string" && shots.some((s) => s.name === shot);
  if (!listing && !one) return res.status(404).send("Not found");

  try {
    if (listing) {
      const drawn = await drawShots();
      res.setHeader("Cache-Control", CACHED);
      return res.json(drawn);
    }
    const png = await drawShot(shot as string);
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", CACHED);
    return res.send(png);
  } catch (error) {
    res.setHeader("Cache-Control", "no-store");
    if (error instanceof ExportError) return res.status(error.status).send(error.message);
    throw error;
  }
}
