import { Rating, Movie } from "../config/db";

export async function upsertRating(userId: number, movieId: number, rating: number) {
  await Rating.upsert({ userId, movieId, rating, ratedAt: new Date() });
  return { ok: true };
}

export async function getRatingsByUser(userId: string) {
  return Rating.findAll({ where: { userId }, include: [Movie], order: [["ratedAt", "DESC"]] });
}

export async function getAverageForMovie(movieId: string) {
  const rows = await Rating.findAll({ where: { movieId } });
  if (!rows.length) return { avg: 0, count: 0 };
  const sum = rows.reduce((s, r) => s + r.rating, 0);
  return { avg: sum / rows.length, count: rows.length };
}

export async function getUserRatedMovieIds(userId: string) {
  const rows = await Rating.findAll({ where: { userId }, attributes: ["movieId"] });
  return new Set(rows.map(r => r.movieId));
}
