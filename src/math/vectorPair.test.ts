import assert from "node:assert/strict";
import { test } from "node:test";
import { dotComponents } from "./vectorPair.ts";

test("傾いた A に対する負の射影と垂線の足を求める", () => {
  const result = dotComponents({ a: { x: 3, y: 4 }, b: { x: -4, y: -2 } });
  assert.deepEqual(result.products, { x: -12, y: -8 });
  assert.equal(result.dot, -20);
  assert.equal(result.projection, -4);
  assert.ok(result.foot);
  assert.ok(Math.abs(result.foot.x + 2.4) < 1e-12);
  assert.ok(Math.abs(result.foot.y + 3.2) < 1e-12);
});

test("ゼロベクトルを射影する場合と射影先がゼロの場合を区別する", () => {
  const zero = { x: 0, y: 0 };
  const v = { x: 1, y: 2 };
  const result = dotComponents({ a: zero, b: v });
  assert.equal(result.dot, 0);
  assert.equal(result.projection, null);
  assert.equal(result.foot, null);
  assert.deepEqual(dotComponents({ a: v, b: zero }).foot, zero);
});
