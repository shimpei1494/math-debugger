import { lengthA, vectorB } from "../../math/vectorPair.ts";

export const steps = ["plane", "determinant", "direction", "area"] as const;
export type Step = (typeof steps)[number];

// 両ベクトルが xy 平面にあるので、外積の x、y 成分は常に 0。
export function calculateCrossProduct(angle: number, reversed = false) {
  const a = { x: lengthA, y: 0 };
  const b = vectorB(angle);
  const [u, v] = reversed ? [b, a] : [a, b];
  const z = (u.x * v.y - u.y * v.x) + 0; // 平行なときの -0 を正規化
  return {
    a, b, z, area: Math.abs(z),
    corner: { x: a.x + b.x, y: a.y + b.y },
  };
}

export type CrossProduct = ReturnType<typeof calculateCrossProduct>;
