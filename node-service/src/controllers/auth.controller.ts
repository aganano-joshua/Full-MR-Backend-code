import { Request, Response } from "express";
import { User } from "../config/db";
import { hashPassword, comparePassword } from "../auth/hash";
import { signJwt } from "../auth/jwt";

export async function register(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "email & password required" });
  const exists = await User.findOne({ where: { email } });
  if (exists) return res.status(409).json({ message: "email already exists" });
  const passwordHash = await hashPassword(password);
  const user = await User.create({ email, passwordHash });
  return res.json({ id: user.id, email: user.email });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ message: "invalid credentials" });
  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "invalid credentials" });
  const token = signJwt({ id: user.id, email: user.email });
  res.json({ token });
}

export async function logout(_req: Request, res: Response) {
  res.json({ ok: true });
}
