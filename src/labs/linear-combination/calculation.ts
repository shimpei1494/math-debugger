import { add, scale, type VectorPair } from "../../math/vectorPair.ts";

export const steps = ["first", "second", "move", "sum"] as const;
export type Step = (typeof steps)[number];

export function combine({ a, b }: VectorPair, s: number, t: number) {
  const first = scale(a, s);
  const second = scale(b, t);
  const sum = add(first, second);
  return { first, second, sum };
}

export function reachable(pair: VectorPair) {
  const values = Array.from({ length: 13 }, (_, i) => (i - 6) / 2);
  const points = values.flatMap(s => values.map(t => combine(pair, s, t).sum));
  const x = Math.max(5, ...points.map(p => p.x));
  const y = Math.max(3, ...points.map(p => p.y));
  return { points, bounds: [{ x, y }, { x: -x, y: -y }] };
}
