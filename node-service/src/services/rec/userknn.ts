import { Rating, Movie } from "../../config/db";
import { pearson, topK } from "../../utils/similarity";

/**
 * User-based kNN
 * 1) Build user->(movie->rating) map
 * 2) Compute Pearson similarity between active user and others on overlap
 * 3) Predict scores for unseen items via weighted average of neighbor ratings
 */
export async function recommendByUserKNN(userId: number, limit = 20) {
  console.log("UserKNN", userId, limit);
  const all = await Rating.findAll();
  if (!all.length) return [];

  // Build maps
  const byUser = new Map<string, Map<string, number>>();
  for (const r of all) {
    if (!byUser.has(String(r.userId))) byUser.set(String(r.userId), new Map());
    byUser.get(String(r.userId))!.set(String(r.movieId), r.rating);
  }

  const me = byUser.get(String(userId));
  if (!me) return []; // no ratings yet

  // Vectorize overlaps & similarity
  const sims: { userId: string; sim: number }[] = [];
  for (const [uid, map] of byUser.entries()) {
    if (uid === String(userId)) continue;
    const overlap: string[] = [];
    for (const mid of me.keys()) if (map.has(mid)) overlap.push(mid);
    if (overlap.length < 2) continue;

    const a = overlap.map(mid => me.get(mid)!);
    const b = overlap.map(mid => map.get(mid)!);
    const sim = pearson(a, b);
    if (sim > 0) sims.push({ userId: uid, sim });
  }

  const neighbors = topK(sims, 30, x => x.sim);
  if (!neighbors.length) return [];

  // Predict for items I haven't rated
  const ratedSet = new Set(me.keys());
  const candidateScores = new Map<string, { num: number; den: number }>();

  for (const n of neighbors) {
    const their = byUser.get(n.userId)!;
    for (const [mid, r] of their.entries()) {
      if (ratedSet.has(mid)) continue;
      const agg = candidateScores.get(mid) || { num: 0, den: 0 };
      agg.num += n.sim * r;
      agg.den += Math.abs(n.sim);
      candidateScores.set(mid, agg);
    }
  }

  const scored: { movieId: string; score: number }[] = [];
  for (const [mid, agg] of candidateScores.entries()) {
    if (agg.den > 0) scored.push({ movieId: mid, score: agg.num / agg.den });
  }

  scored.sort((a,b)=>b.score - a.score);
  const ids = scored.slice(0, limit).map(s => s.movieId);
  const movies = await Movie.findAll({ where: { id: ids } });
  console.log("UserKNN found", scored, "candidates");
  return scored.slice(0, limit).map(s => ({
    movieId: s.movieId,
    score: s.score,
    movie: movies.find(m => String(m.id) === s.movieId)
  }));
}
