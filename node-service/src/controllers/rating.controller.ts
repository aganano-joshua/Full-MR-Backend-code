import { Request, Response } from "express";
import { Rating, Movie } from "../config/db";

export async function myRatings(req: Request, res: Response) {
  const userId = req.user!.id;
  const ratings = await Rating.findAll({ where: { userId }, include: [Movie], order: [["ratedAt","DESC"]] });
  res.json(ratings);
}

export async function addOrUpdate(req: Request, res: Response) {
  const userId = req.user!.id;
  const { movieId, rating } = req.body;
  if (!movieId || !rating) return res.status(400).json({ message: "movieId & rating required" });
  await Rating.upsert({ userId: Number(userId), movieId: Number(movieId), rating: Number(rating), ratedAt: new Date() });
  res.json({ ok: true });
}
