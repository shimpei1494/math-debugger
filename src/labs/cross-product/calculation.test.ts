import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateCrossProduct, crossProduct } from "./calculation.ts";

test("直交で面積は最大、順序を交換すると向きだけ反転する", () => {
  const normal = calculateCrossProduct(90);
  assert.deepEqual(normal.corner, { x: 3, y: 2 });
  assert.equal(normal.z, 6);
  assert.equal(normal.area, 6);
  const swapped = calculateCrossProduct(90, true);
  assert.equal(swapped.z, -6);
  assert.equal(swapped.area, 6);
});

test("平行なときはどちらの順序でも外積がゼロになる", () => {
  for (const degrees of [0, 180]) {
    for (const reversed of [false, true]) {
      assert.equal(calculateCrossProduct(degrees, reversed).z, 0);
    }
  }
});

test("全角度で面積は底辺×高さに一致し、外積は反交換的", () => {
  for (let angle = 0; angle <= 180; angle++) {
    const normal = calculateCrossProduct(angle);
    const reversed = calculateCrossProduct(angle, true);
    assert.ok(Math.abs(normal.area - 6 * Math.sin(angle * Math.PI / 180)) < 1e-12);
    assert.equal(normal.z + reversed.z, 0);
    assert.equal(normal.area, reversed.area);
    assert.deepEqual(normal.corner, reversed.corner);
  }
});

test("傾いた底辺でも高さと面積を求め、順序で z の符号が変わる", () => {
  const pair = { a: { x: 3, y: 4 }, b: { x: 4, y: -3 } };
  const normal = crossProduct(pair);
  assert.equal(normal.base, 5);
  assert.equal(normal.area, 25);
  assert.equal(normal.height, 5);
  assert.equal(normal.z, -25);
  assert.deepEqual(normal.foot, { x: 0, y: 0 });
  assert.equal(crossProduct(pair, true).z, 25);
});

test("小数の平行な組と、わずかな面積を持つ組を区別する", () => {
  assert.equal(crossProduct({ a: { x: 0.1, y: 0.3 }, b: { x: 1, y: 3 } }).z, 0);
  assert.equal(crossProduct({ a: { x: 0.01, y: 0 }, b: { x: 0, y: 0.01 } }).area, 0.0001);
});
