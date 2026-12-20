import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "../../lib/session";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession(req, res);
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ user: session.steamId ? { steamId: session.steamId } : null });
}
