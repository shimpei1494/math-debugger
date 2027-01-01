import assert from "node:assert/strict";
import { test } from "node:test";
import { transforms } from "../../math/matrix.ts";
import { determinant, swapColumns } from "./calculation.ts";

test("行列の列から平行四辺形の頂点と符号付き面積を求める", () => {
  assert.deepEqual(determinant({ x: { x: 1, y: 2 }, y: { x: 3, y: 4 } }), {
    u: { x: 1, y: 3 }, v: { x: 2, y: 4 }, corner: { x: 3, y: 7 },
    main: 4, other: 6, det: -2, area: 2,
  });
});

test("回転とせん断は面積を保ち、縦横が 2 倍なら面積は 4 倍になる", () => {
  assert.equal(determinant(transforms.rotate).det, 1);
  assert.equal(determinant(transforms.shear).det, 1);
  assert.equal(determinant(transforms.enlarge).area, 4);
  assert.equal(determinant(transforms.shrink).area, 0.25);
  assert.equal(determinant(transforms.reflect).det, -1);
});

test("列を交換すると面積は同じで行列式の符号が反転する", () => {
  for (const matrix of Object.values(transforms)) {
    const before = determinant(matrix);
    const after = determinant(swapColumns(matrix));
    assert.equal(before.det + after.det, 0);
    assert.equal(after.area, before.area);
    assert.deepEqual(after.u, before.v);
    assert.deepEqual(swapColumns(swapColumns(matrix)), matrix);
  }
});

test("小数を含む平行な列、ゼロ行列、ごく小さな面積を区別する", () => {
  assert.equal(determinant({ x: { x: 0.1, y: 1 }, y: { x: 0.3, y: 3 } }).det, 0);
  assert.equal(determinant({ x: { x: 0, y: 0 }, y: { x: 0, y: 0 } }).area, 0);
  assert.equal(determinant({ x: { x: 0.01, y: 0 }, y: { x: 0, y: -0.01 } }).det, -0.0001);
});
