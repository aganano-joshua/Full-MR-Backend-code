export function toInt(v: any, def: number) {
  const n = parseInt(String(v), 10); return Number.isFinite(n) ? n : def;
}
