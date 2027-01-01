import { add, scale, type VectorPair } from "../../math/vectorPair.ts";

export const steps = ["first", "second", "move", "sum"] as const;
export type Step = (typeof steps)[number];

export function combine({ a, b }: VectorPair, s: number, t: number) {
  const first = scale(a, s);
  const second = scale(b, t);
  const sum = add(first, second);
  return { first, second, sum };
}
