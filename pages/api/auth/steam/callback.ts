import type { NextApiRequest, NextApiResponse } from "next";
import { RelyingParty } from "openid";
import { getSession } from "../../../lib/session";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).end();
  const base = process.env.APP_URL;
  if (!base) return res.status(500).send("APP_URL is not configured.");

  const callback = `${base.replace(/\/$/, "")}/api/auth/steam/callback`;
  const realm = `${base.replace(/\/$/, "")}/`;
  const relyingParty = new RelyingParty(callback, realm, true, false, []);

  relyingParty.verifyAssertion(req, async (err, result) => {
    if (err || !result?.authenticated || !result.claimedIdentifier) {
      return res.status(401).send("Steam identity verification failed.");
    }

    // Accept only the canonical Steam OpenID claimed_id format.
    const match = result.claimedIdentifier.match(/^https:\/\/steamcommunity\.com\/openid\/id\/([0-9]{17})$/);
    if (!match) return res.status(401).send("Invalid Steam identity.");

    const session = await getSession(req, res);
    session.steamId = match[1];
    await session.save();
    return res.redirect("/");
  });
}
