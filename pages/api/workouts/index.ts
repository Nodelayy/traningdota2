import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "../../../lib/session";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession(req, res);
  if (!session.steamId) return res.status(401).json({ error: "Sign in with Steam first." });

  // Ownership is always derived from the verified server-side session, never from request JSON.
  if (req.method === "GET") {
    const { data, error } = await supabaseAdmin
      .from("workouts")
      .select("id, training_date, category, duration_minutes, notes")
      .eq("steam_id", session.steamId)
      .order("training_date", { ascending: false })
      .limit(100);
    if (error) return res.status(500).json({ error: "Could not load workouts." });
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ workouts: data ?? [] });
  }

  if (req.method === "POST") {
    const { category, durationMinutes, notes } = req.body ?? {};
    const allowed = ["Last hits", "Кастомка / механика", "Пул героев", "Реплей-ревью", "Ranked", "Другое"];
    if (!allowed.includes(category)) return res.status(400).json({ error: "Invalid workout category." });
    const duration = Number(durationMinutes);
    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      return res.status(400).json({ error: "Duration must be between 1 and 1440 minutes." });
    }
    if (typeof notes !== "string" || notes.length > 2000) {
      return res.status(400).json({ error: "Notes must be 2000 characters or fewer." });
    }

    const { data, error } = await supabaseAdmin.from("workouts").insert({
      steam_id: session.steamId,
      category,
      duration_minutes: duration,
      notes: notes.trim() || null
    }).select("id").single();

    if (error) return res.status(500).json({ error: "Could not save workout." });
    return res.status(201).json({ id: data.id });
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).end();
}
