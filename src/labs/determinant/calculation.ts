import type { Matrix } from "../../math/matrix.ts";
import { add, signedArea } from "../../math/vectorPair.ts";

export const steps = ["columns", "products", "difference", "area"] as const;
export type Step = (typeof steps)[number];

export function swapColumns({ x, y }: Matrix): Matrix {
  return { x: { x: x.y, y: x.x }, y: { x: y.y, y: y.x } };
}

export function determinant({ x, y }: Matrix) {
  const u = { x: x.x, y: y.x };
  const v = { x: x.y, y: y.y };
  const det = signedArea(u, v);
  return {
    u, v, corner: add(u, v),
    main: x.x * y.y, other: x.y * y.x,
    det, area: Math.abs(det),
  };
}
