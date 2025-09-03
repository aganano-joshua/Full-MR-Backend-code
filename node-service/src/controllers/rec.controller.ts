// import { Request, Response } from "express";
// import { recommendByItemKNN } from "../services/rec/itemknn";
// import { recommendByUserKNN } from "../services/rec/userknn";
// import { recommendBySVD, trainSVDNow } from "../services/rec/svd";
// import { getRecommendations } from "../services/rec/ncf";
// import { hybridRecommend } from "../services/rec/hybrid";
// import { toInt } from "../utils/pagination";

// export async function recommend(req: Request, res: Response) {
//   const userId = req.user!.id;
//   const strategy = (req.query.strategy as string) || "hybrid";
//   const limit = Math.min(toInt(req.query.limit, 20), 100);

//   const impl: any = {
//     userknn: recommendByUserKNN,
//     itemknn: recommendByItemKNN,
//     mf: recommendBySVD,
//     svd: recommendBySVD,
//     ncf: getRecommendations,
//     hybrid: hybridRecommend,
//   };
//   const fn = impl[strategy] || impl["hybrid"];

//   try {
//     const items = await fn(userId, limit);
//     res.json({ strategy, items });
//   } catch (e: any) {
//     console.error(e);
//     res.status(500).json({ message: "recommendation failed", error: String(e?.message || e) });
//   }
// }

// export async function similarToItem(req: Request, res: Response) {
//   const movieId = req.params.id;
//   const items = await recommendByItemKNN(req.user!.id, 50, movieId);
//   res.json({ base: movieId, items });
// }

// export async function trainSVD(_req: Request, res: Response) {
//   await trainSVDNow();
//   res.json({ ok: true });
// }

// // export async function trainNCF(_req: Request, res: Response) {
// //   await trainNCFNow();
// //   res.json({ ok: true });
// // }


import { Request, Response } from "express";
import { hybridRecommend } from "../services/rec/hybrid";
// import { hybridRecommend } from "../recommenders/hybrid";

export async function recommend(req: Request, res: Response) {
  const userId = req.user!.id; // assuming auth middleware sets this
  const limit = parseInt(req.query.limit as string) || 20;

  const recs = await hybridRecommend(Number(userId), limit);
  res.json({ userId, results: recs });
}
