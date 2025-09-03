export function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return (na && nb) ? (dot / (Math.sqrt(na) * Math.sqrt(nb))) : 0;
}

export function pearson(x: number[], y: number[]) {
  const n = Math.min(x.length, y.length);
  if (n === 0) return 0;
  const mx = mean(x), my = mean(y);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const a = x[i] - mx, b = y[i] - my;
    num += a * b; dx += a * a; dy += b * b;
  }
  return (dx && dy) ? (num / Math.sqrt(dx * dy)) : 0;
}
function mean(arr: number[]) { return arr.reduce((s, v) => s + v, 0) / (arr.length || 1); }

export function topK<T>(arr: T[], k: number, getScore: (x: T)=>number) {
  return arr.sort((a,b)=>getScore(b)-getScore(a)).slice(0,k);
}
