import { sumTerms, type Vector } from "../../math/vectorPair.ts";

// x は第 1 行、y は第 2 行。各行と入力ベクトルの内積が出力の各成分になる。
export type Matrix = { x: Vector; y: Vector };

export const transforms = {
  rotate: { x: { x: 0, y: -1 }, y: { x: 1, y: 0 } },
  enlarge: { x: { x: 2, y: 0 }, y: { x: 0, y: 2 } },
  shrink: { x: { x: 0.5, y: 0 }, y: { x: 0, y: 0.5 } },
  reflect: { x: { x: 1, y: 0 }, y: { x: 0, y: -1 } },
  identity: { x: { x: 1, y: 0 }, y: { x: 0, y: 1 } },
} satisfies Record<string, Matrix>;

export const steps = ["input", "x", "y", "result"] as const;
export type Step = (typeof steps)[number];

export function transform(matrix: Matrix, a: Vector): Vector {
  return {
    x: sumTerms(matrix.x.x * a.x, matrix.x.y * a.y),
    y: sumTerms(matrix.y.x * a.x, matrix.y.y * a.y),
  };
}
