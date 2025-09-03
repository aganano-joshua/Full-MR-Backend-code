import { Request, Response } from "express";
import { getPublicProfile, getPreferences, updatePreferences } from "../services/user.service";

export async function me(req: Request, res: Response) {
  const u = await getPublicProfile(req.user!.id);
  if (!u) return res.status(404).json({ message: "User not found" });
  res.json(u);
}

export async function getMyPreferences(req: Request, res: Response) {
  const prefs = await getPreferences(req.user!.id);
  res.json(prefs);
}

export async function updateMyPreferences(req: Request, res: Response) {
  const body = req.body ?? {};
  const prefs = await updatePreferences(req.user!.id, body);
  res.json(prefs);
}
