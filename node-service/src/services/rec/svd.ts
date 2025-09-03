import { MFItemFactor, MFUserFactor, Movie, Rating } from "../../config/db";

/**
 * Very small, readable FunkSVD trainer (SGD) for explicit ratings.
 * Stores factors in Postgres tables mf_user_factors / mf_item_factors.
 * Defaults are tiny to keep it quick for a starter.
 */

const K = 32;        // latent dim
const LR = 0.01;     // learning rate
const REG = 0.05;    // L2 regularization
const EPOCHS = 3;    // small for demo

type Vec = number[];

function randn(size: number) {
  const v: number[] = [];
  for (let i=0;i<size;i++) v.push((Math.random()-0.5) * 0.1);
  return v;
}
function dot(a: Vec, b: Vec) { let s=0; for (let i=0;i<a.length;i++) s+=a[i]*b[i]; return s; }

export async function trainSVDNow() {
  const ratings = await Rating.findAll();
  if (!ratings.length) return;

  // Map user/item indices
  const users = Array.from(new Set(ratings.map(r=>r.userId)));
  const items = Array.from(new Set(ratings.map(r=>r.movieId)));
  const uidIdx = new Map(users.map((u,i)=>[u,i]));
  const iidIdx = new Map(items.map((m,i)=>[m,i]));

  const U: Vec[] = users.map(()=>randn(K));
  const V: Vec[] = items.map(()=>randn(K));
  const bu = new Array(users.length).fill(0);
  const bi = new Array(items.length).fill(0);
  const mu = ratings.reduce((s,r)=>s + r.rating, 0)/ratings.length;

  for (let epoch=0; epoch<EPOCHS; epoch++) {
    for (const r of ratings) {
      const ui = uidIdx.get(r.userId)!;
      const ii = iidIdx.get(r.movieId)!;
      const pred = mu + bu[ui] + bi[ii] + dot(U[ui], V[ii]);
      const e = r.rating - pred;

      // bias updates
      bu[ui] += LR * (e - REG * bu[ui]);
      bi[ii] += LR * (e - REG * bi[ii]);

      // factors
      const uVec = U[ui].slice();
      const iVec = V[ii].slice();
      for (let k=0;k<K;k++) {
        U[ui][k] += LR * (e * iVec[k] - REG * uVec[k]);
        V[ii][k] += LR * (e * uVec[k] - REG * iVec[k]);
      }
    }
  }

  // Persist
  await MFUserFactor.destroy({ where: {} });
  await MFItemFactor.destroy({ where: {} });
  await MFUserFactor.bulkCreate(users.map((u,idx)=>({ userId: u, factors: U[idx], bias: bu[idx] })));
  await MFItemFactor.bulkCreate(items.map((m,idx)=>({ movieId: m, factors: V[idx], bias: bi[idx] })));
}

export async function recommendBySVD(userId: number, limit = 20) {
  console.log("SVD", userId, limit);
  const uf = await MFUserFactor.findByPk(userId);
  if (!uf) return [];
  const items = await MFItemFactor.findAll();
  const scored = items.map(i => ({
    movieId: i.movieId,
    score: dot(uf.factors as number[], i.factors as number[]) + (uf.bias || 0) + (i.bias || 0)
  }));
  // exclude already rated
  const rated = await Rating.findAll({ where: { userId } });
  const ratedSet = new Set(rated.map(r=>r.movieId));
  const filtered = scored.filter(s => !ratedSet.has(s.movieId)).sort((a,b)=>b.score - a.score).slice(0, limit);
  const movies = await Movie.findAll({ where: { id: filtered.map(f=>f.movieId) } });
  console.log("SVD found", scored, "candidates");
  return filtered.map(s => ({ movieId: s.movieId, score: s.score, movie: movies.find(m => m.id === s.movieId) }));
}
