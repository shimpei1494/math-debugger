import { add, anglePair, dotComponents, magnitude, sumTerms, type VectorPair } from "../../math/vectorPair.ts";

export const steps = ["plane", "determinant", "direction", "area"] as const;
export type Step = (typeof steps)[number];

// 両ベクトルが xy 平面にあるので、外積の x、y 成分は常に 0。
export function calculateCrossProduct(angle: number, reversed = false) {
  return crossProduct(anglePair(angle), reversed);
}

export function crossProduct(pair: VectorPair, reversed = false) {
  const { a, b } = pair;
  const [u, v] = reversed ? [b, a] : [a, b];
  const z = sumTerms(u.x * v.y, -u.y * v.x);
  const base = magnitude(a);
  const area = Math.abs(z);
  return {
    a, b, z, area, base, corner: add(a, b),
    foot: dotComponents(pair).foot,
    height: base === 0 ? null : area / base,
  };
}

export type CrossProduct = ReturnType<typeof calculateCrossProduct>;
