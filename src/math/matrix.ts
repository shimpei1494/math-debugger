import type { Vector } from "./vectorPair.ts";

// x は第 1 行、y は第 2 行。各行と入力ベクトルの内積が出力の各成分になる。
export type Matrix = { x: Vector; y: Vector };

export const transforms = {
  rotate: { x: { x: 0, y: -1 }, y: { x: 1, y: 0 } },
  enlarge: { x: { x: 2, y: 0 }, y: { x: 0, y: 2 } },
  shrink: { x: { x: 0.5, y: 0 }, y: { x: 0, y: 0.5 } },
  reflect: { x: { x: 1, y: 0 }, y: { x: 0, y: -1 } },
  stretch: { x: { x: 2, y: 1 }, y: { x: 1, y: 2 } },
  shear: { x: { x: 1, y: 1 }, y: { x: 0, y: 1 } },
  collapse: { x: { x: 1, y: 2 }, y: { x: 0.5, y: 1 } },
  identity: { x: { x: 1, y: 0 }, y: { x: 0, y: 1 } },
} satisfies Record<string, Matrix>;

export function sameMatrix(a: Matrix, b: Matrix) {
  return a.x.x === b.x.x && a.x.y === b.x.y && a.y.x === b.y.x && a.y.y === b.y.y;
}
