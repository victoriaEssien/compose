// Signed-in check that export works where Compose is deployed: starts the browser and draws the
// made-up sample cover, touching no one's posts. Answers the PNG, with what was measured in the
// X-Render-* headers, or 503 with the reason.
import type { NextApiRequest, NextApiResponse } from "next";

import { auth } from "@/server/auth";
import { ExportError, renderCheck } from "@/server/export-slides";

export const config = { maxDuration: 60 };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(name, value);
  }
  const session = await auth.api.getSession({ headers });
  if (!session) return res.status(401).send("Unauthorized");

  const started = Date.now();
  try {
    const check = await renderCheck();
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Render-Browser", check.browser);
    res.setHeader("X-Render-Ms", String(check.ms));
    res.setHeader("X-Render-Total-Ms", String(Date.now() - started));
    res.setHeader("X-Render-Problems", JSON.stringify(check.problems));
    return res.send(check.png);
  } catch (error) {
    if (error instanceof ExportError) return res.status(error.status).send(error.message);
    throw error;
  }
}
