import { Request, Response, NextFunction } from "express";
import { verifyJwt } from "./jwt";

export interface AuthUser { id: string; email: string; }
declare global { // extend Express Request
  namespace Express { interface Request { user?: AuthUser } }
}
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = (req.cookies as any)?.token || req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const payload = verifyJwt<AuthUser>(token);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}
