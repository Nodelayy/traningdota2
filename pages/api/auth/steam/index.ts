import type { NextApiRequest, NextApiResponse } from "next";
import { RelyingParty } from "openid";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).end();
  const base = process.env.APP_URL;
  if (!base) return res.status(500).send("APP_URL is not configured.");

  const callback = `${base.replace(/\/$/, "")}/api/auth/steam/callback`;
  const realm = `${base.replace(/\/$/, "")}/`;
  const relyingParty = new RelyingParty(callback, realm, true, false, []);

  relyingParty.authenticate("https://steamcommunity.com/openid", false, (err, url) => {
    if (err || !url) return res.status(500).send("Could not start Steam sign-in.");
    res.redirect(url);
  });
}
