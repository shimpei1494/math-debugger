import { sumTerms, type Vector } from "./vectorPair.ts";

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

export function transform(matrix: Matrix, a: Vector): Vector {
  return {
    x: sumTerms(matrix.x.x * a.x, matrix.x.y * a.y),
    y: sumTerms(matrix.y.x * a.x, matrix.y.y * a.y),
  };
}

export function verticalScale(k: number): Matrix {
  return { x: { x: 1, y: 0 }, y: { x: 0, y: k } };
}

export function interpolate(target: Matrix, t: number): Matrix {
  if (t === 0) return transforms.identity;
  if (t === 1) return target;
  // 回転中も距離が保たれるように、成分ではなく角度を補間する。
  if (sameMatrix(target, transforms.rotate)) {
    const c = Math.cos(t * Math.PI / 2), s = Math.sin(t * Math.PI / 2);
    return { x: { x: c, y: -s }, y: { x: s, y: c } };
  }
  return {
    x: { x: 1 + (target.x.x - 1) * t, y: target.x.y * t },
    y: { x: target.y.x * t, y: 1 + (target.y.y - 1) * t },
  };
}
