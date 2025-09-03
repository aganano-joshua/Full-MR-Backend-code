import { recommendByItemKNN } from "./itemknn";
import { recommendByUserKNN } from "./userknn";
import { recommendBySVD } from "./svd";
import { getRecommendations } from "./ncf";

// /** Blend all strategies with tunable weights */
// export async function hybridRecommend(userId: number, limit = 20) {
//   const [item, user, mf, ncf] = await Promise.all([
//     recommendByItemKNN(userId, 100),
//     recommendByUserKNN(userId, 100),
//     recommendBySVD(userId, 100),
//     getRecommendations(Number(userId), 10),
//   ]);

//   const W = { item: 0.35, user: 0.25, mf: 0.25, ncf: 0.15 }; // tweak
//   const map = new Map<string, number>();

//   function add(list: any[], w: number) {
//     for (const x of list) map.set(x.movieId, (map.get(x.movieId) || 0) + w * x.score);
//   }
//   add(item, W.item); add(user, W.user); add(mf, W.mf); add(ncf, W.ncf);

//   const combined = [...map.entries()].map(([movieId, score]) => ({ movieId, score }));
//   combined.sort((a,b)=>b.score - a.score);
//   const top = combined.slice(0, limit);

//   // Attach movie data if any of the sources had it
//   const byId = new Map<string, any>();
//   for (const arr of [item, user, mf, ncf]) for (const x of arr) if (x.movie) byId.set(x.movieId, x.movie);
//   return top.map(t => ({ movieId: t.movieId, score: t.score, movie: byId.get(t.movieId) }));
// }


// export async function hybridRecommend(userId: number, limit = 20) {
//   const [item, user, mf, ncf] = await Promise.all([
//     recommendByItemKNN(userId, 100),
//     recommendByUserKNN(userId, 100),
//     recommendBySVD(userId, 100),
//     getRecommendations(Number(userId), 10),
//   ]);

//   const W = { item: 0.35, user: 0.25, mf: 0.25, ncf: 0.15 };
//   const map = new Map<string, number>();

//   function add(list: any[], w: number) {
//     for (const x of list) {
//       const id = String(x.movieId); // ✅ normalize all IDs to string
//       map.set(id, (map.get(id) || 0) + w * x.score);
//     }
//   }
//   add(item, W.item);
//   add(user, W.user);
//   add(mf, W.mf);
//   add(ncf, W.ncf);

//   const combined = [...map.entries()].map(([movieId, score]) => ({ movieId, score }));
//   combined.sort((a, b) => b.score - a.score);
//   const top = combined.slice(0, limit);

//   // Attach movie metadata (normalize IDs too)
//   const byId = new Map<string, any>();
//   for (const arr of [item, user, mf, ncf]) {
//     for (const x of arr) {
//       if (x.movie) byId.set(String(x.movieId), x.movie);
//     }
//   }

//   return top.map(t => ({
//     movieId: t.movieId,
//     score: t.score,
//     movie: byId.get(t.movieId) || null, // fallback to null if missing
//   }));
// }

// export async function hybridRecommend(userId: number, limit = 20) {
//   const [item, user, mf, ncf] = await Promise.all([
//     recommendByItemKNN(userId, limit),
//     recommendByUserKNN(userId, limit),
//     recommendBySVD(userId, limit),
//     getRecommendations(userId, limit),
//   ]);

//   return {
//     userId,
//     results: {
//       itemKNN: item.map(x => ({
//         movieId: String(x.movieId),
//         score: x.score,
//         movie: x.movie || null
//       })),
//       userKNN: user.map(x => ({
//         movieId: String(x.movieId),
//         score: x.score,
//         movie: x.movie || null
//       })),
//       svd: mf.map(x => ({
//         movieId: String(x.movieId),
//         score: x.score,
//         movie: x.movie || null
//       })),
//       ncf: ncf.map((x: any, i: any) => ({
//         movieId: String(x.movieId),
//         score: x.score ?? (1.0 - i * 0.01), // fallback rank → score
//         movie: x.movie || null
//       }))
//     }
//   };
// }

export async function hybridRecommend(userId: number, limit = 20) {
  const [item, user, mf, ncf] = await Promise.all([
    recommendByItemKNN(userId, limit),
    recommendByUserKNN(userId, limit),
    recommendBySVD(userId, limit),
    getRecommendations(userId, limit),
  ]);

  // ---------------------------
  // 1. Build combined hybrid list
  // ---------------------------
  const W = { item: 0.35, user: 0.25, mf: 0.25, ncf: 0.15 };
  const scoreMap = new Map<string, number>();
  const metaMap = new Map<string, any>();

  function add(list: any[], w: number) {
    for (const x of list) {
      const id = String(x.movieId);
      scoreMap.set(id, (scoreMap.get(id) || 0) + w * (x.score ?? 1));
      if (x.movie) metaMap.set(id, x.movie);
    }
    console.log("Added", list.length, "items with weight", w);
  }

  add(item, W.item);
  add(user, W.user);
  add(mf, W.mf);
  add(ncf, W.ncf);

  const combined = [...scoreMap.entries()]
    .map(([movieId, score]) => ({
      movieId,
      score,
      movie: metaMap.get(movieId) || null,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  // ---------------------------
  // 2. Return structured response
  // ---------------------------
  return {
    userId,
    combined, // ✅ blended top-N list
    models: {
      itemKNN: item,
      userKNN: user,
      svd: mf,
      ncf: ncf,
    },
  };
}

