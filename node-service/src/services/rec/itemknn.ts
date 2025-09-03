import { Rating, Movie } from "../../config/db";
import { cosine, topK } from "../../utils/similarity";

/**
 * Item-based CF (on-the-fly)
 * Build item rating vectors -> cosine similarity
 * Score candidates via weighted sum of similarities to user's rated items
 */
export async function recommendByItemKNN(userId: number, limit = 20, baseMovieId?: string) {
  console.log("ItemKNN", userId, limit, baseMovieId);
  const all = await Rating.findAll();
  if (!all.length) return [];

  // Build item -> (user->rating)
  const byItem = new Map<string, Map<string, number>>();
  // Build user -> (item->rating)
  const byUser = new Map<string, Map<string, number>>();

  for (const r of all) {
    const movieIdStr = String(r.movieId);
    const userIdStr = String(r.userId);

    if (!byItem.has(movieIdStr)) byItem.set(movieIdStr, new Map());
    byItem.get(movieIdStr)!.set(userIdStr, r.rating);

    if (!byUser.has(userIdStr)) byUser.set(userIdStr, new Map());
    byUser.get(userIdStr)!.set(movieIdStr, r.rating);
  }

  if (baseMovieId) {
    // return items most similar to base
    const target = byItem.get(baseMovieId);
    if (!target) return [];
    const sims: { movieId: string; score: number }[] = [];
    for (const [mid, vec] of byItem.entries()) {
      if (mid === baseMovieId) continue;
      const users = [...target.keys()].filter(u => vec.has(u));
      if (users.length < 2) continue;
      const a = users.map(u => target.get(u)!);
      const b = users.map(u => vec.get(u)!);
      const score = cosine(a, b);
      if (score > 0) sims.push({ movieId: mid, score });
    }
    sims.sort((x,y)=>y.score - x.score);
    const ids = sims.slice(0, limit).map(s => s.movieId);
    const movies = await Movie.findAll({ where: { id: ids } });
    return sims.slice(0, limit).map(s => ({ movieId: s.movieId, score: s.score, movie: movies.find(m => String(m.id) === s.movieId) }));
  }

  const me = byUser.get(String(userId));
  if (!me) return [];

  const rated = [...me.keys()];
  const ratedSet = new Set(rated);

  // Precompute neighbors to user-rated items
  const similarityCache = new Map<string, number>(); // key `${a}|${b}`
  function simItems(a: string, b: string) {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (similarityCache.has(key)) return similarityCache.get(key)!;
    const A = byItem.get(a), B = byItem.get(b);
    if (!A || !B) return 0;
    const users = [...A.keys()].filter(u => B.has(u));
    if (users.length < 2) return 0;
    const v1 = users.map(u => A.get(u)!);
    const v2 = users.map(u => B.get(u)!);
    const s = cosine(v1, v2);
    similarityCache.set(key, s);
    return s;
  }

  // Candidate scores
  const candidate = new Map<string, { num: number; den: number }>();
  for (const i of rated) {
    for (const j of byItem.keys()) {
      if (ratedSet.has(j) || i === j) continue;
      const s = simItems(i, j);
      if (s <= 0) continue;
      const agg = candidate.get(j) || { num: 0, den: 0 };
      agg.num += s * me.get(i)!;
      agg.den += Math.abs(s);
      candidate.set(j, agg);
    }
  }

  const scored: { movieId: string; score: number }[] = [];
  for (const [mid, agg] of candidate.entries()) {
    if (agg.den > 0) scored.push({ movieId: mid, score: agg.num / agg.den });
  }
  scored.sort((a,b)=>b.score - a.score);

  const ids = scored.slice(0, limit).map(s => s.movieId);
  const movies = await Movie.findAll({ where: { id: ids } });
  console.log("ItemKNN found", scored, "candidates");
  return scored.slice(0, limit).map(s => ({ movieId: s.movieId, score: s.score, movie: movies.find(m => String(m.id) === s.movieId) }));
}
