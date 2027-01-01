import assert from "node:assert/strict";
import { test } from "node:test";
import { angleFromDirection, calculateDotProduct } from "./calculation.ts";

test("60° の B は (1, √3) で内積は 3", () => {
  const { b, dot } = calculateDotProduct(60);
  assert.ok(Math.abs(b.x - 1) < 1e-12);
  assert.ok(Math.abs(b.y - Math.sqrt(3)) < 1e-12);
  assert.ok(Math.abs(dot - 3) < 1e-12);
});

test("同方向・直交・逆方向では軸上の座標が厳密に 0 になる", () => {
  assert.deepEqual(calculateDotProduct(0), { b: { x: 2, y: 0 }, products: { x: 6, y: 0 }, dot: 6, projection: 2 });
  assert.deepEqual(calculateDotProduct(90), { b: { x: 0, y: 2 }, products: { x: 0, y: 0 }, dot: 0, projection: 0 });
  assert.deepEqual(calculateDotProduct(180), { b: { x: -2, y: 0 }, products: { x: -6, y: 0 }, dot: -6, projection: -2 });
});

test("スライダーの全角度で B の長さと内積の符号を保つ", () => {
  for (let angle = 0; angle <= 180; angle++) {
    const { b, products, dot, projection } = calculateDotProduct(angle);
    assert.equal(products.x, 3 * b.x);
    assert.equal(products.y, 0);
    assert.equal(dot, products.x + products.y);
    assert.ok(Math.abs(projection - b.x) < 1e-12);
    assert.ok(Math.abs(Math.hypot(b.x, b.y) - 2) < 1e-12, `${angle}°`);
    assert.equal(Math.sign(dot), Math.sign(90 - angle), `${angle}°`);
    assert.equal(dot, 3 * b.x, `${angle}°`);
  }
});

test("教材の範囲外や非有限の角度は受け付けない", () => {
  for (const angle of [-1, 181, NaN, Infinity, -Infinity]) {
    assert.throws(() => calculateDotProduct(angle), RangeError);
  }
});

test("ドラッグ方向を半円上の整数角度に変換し、原点では変更しない", () => {
  for (let angle = 0; angle <= 180; angle++) {
    const { b } = calculateDotProduct(angle);
    assert.equal(angleFromDirection(b.x, b.y), angle);
  }
  assert.equal(angleFromDirection(0, 0), undefined);
  assert.equal(angleFromDirection(0, -1), undefined);
  assert.equal(angleFromDirection(1, -1), 0);
  assert.equal(angleFromDirection(-1, -1), 180);
});
