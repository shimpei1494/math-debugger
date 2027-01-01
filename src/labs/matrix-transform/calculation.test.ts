import assert from "node:assert/strict";
import { test } from "node:test";
import { transforms } from "../../math/matrix.ts";
import { transform } from "./calculation.ts";

test("90° の反時計回りの回転は長さを保ち、4 回で元に戻る", () => {
  const a = { x: 3, y: -4 };
  const first = transform(transforms.rotate, a);
  assert.deepEqual(first, { x: 4, y: 3 });
  assert.equal(Math.hypot(first.x, first.y), 5);
  const twice = transform(transforms.rotate, first);
  assert.deepEqual(transform(transforms.rotate, transform(transforms.rotate, twice)), a);
});

test("拡大と縮小、x 軸を基準にした反転、単位行列", () => {
  const a = { x: -1.25, y: 2.5 };
  assert.deepEqual(transform(transforms.enlarge, a), { x: -2.5, y: 5 });
  assert.deepEqual(transform(transforms.shrink, a), { x: -0.625, y: 1.25 });
  assert.deepEqual(transform(transforms.reflect, a), { x: -1.25, y: -2.5 });
  assert.deepEqual(transform(transforms.identity, a), a);
});

test("各行と入力の内積を順に並べる。列と取り違えない", () => {
  const matrix = { x: { x: 1, y: 2 }, y: { x: 3, y: 4 } };
  assert.deepEqual(transform(matrix, { x: -2, y: 3 }), { x: 4, y: 6 });
  assert.deepEqual(transform(matrix, { x: 0, y: 0 }), { x: 0, y: 0 });
});

test("小数の打ち消しで原点に移る場合と小さな非ゼロの成分を区別する", () => {
  const a = { x: 3, y: -1 };
  assert.deepEqual(transform({ x: { x: 0.1, y: 0.3 }, y: { x: -1, y: -3 } }, a), { x: 0, y: 0 });
  assert.equal(transform(transforms.shrink, { x: 0.01, y: 0 }).x, 0.005);
});
