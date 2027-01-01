import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateCrossProduct } from "./calculation.ts";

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
