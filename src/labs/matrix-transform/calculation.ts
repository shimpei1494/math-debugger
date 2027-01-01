import type { Matrix } from "../../math/matrix.ts";
import { sumTerms, type Vector } from "../../math/vectorPair.ts";

export const steps = ["input", "x", "y", "result"] as const;
export type Step = (typeof steps)[number];

export function transform(matrix: Matrix, a: Vector): Vector {
  return {
    x: sumTerms(matrix.x.x * a.x, matrix.x.y * a.y),
    y: sumTerms(matrix.y.x * a.x, matrix.y.y * a.y),
  };
}
