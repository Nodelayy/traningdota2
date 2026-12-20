import { getIronSession, IronSessionOptions } from "iron-session";
import type { NextApiRequest, NextApiResponse } from "next";

export type SessionData = {
  steamId?: string;
};

const password = process.env.SESSION_PASSWORD;
if (!password || password.length < 32) {
  // Fail closed rather than silently using an insecure session secret.
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_PASSWORD must be set and at least 32 characters long.");
  }
}

export const sessionOptions: IronSessionOptions = {
  cookieName: "dota_training_session",
  password: password && password.length >= 32 ? password : "development-only-secret-change-this-123456",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  }
};

export function getSession(req: NextApiRequest, res: NextApiResponse) {
  return getIronSession<SessionData>(req, res, sessionOptions);
}
