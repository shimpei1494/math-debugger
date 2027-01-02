import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, reachable } from "./calculation.ts";

test("負の係数で向きを反転してから、対応する成分を足す", () => {
  const pair = { a: { x: 2, y: 1 }, b: { x: -1, y: 2 } };
  assert.deepEqual(combine(pair, -1.5, 0.5), {
    first: { x: -3, y: -1.5 },
    second: { x: -0.5, y: 1 },
    sum: { x: -3.5, y: -0.5 },
  });
  assert.deepEqual(combine(pair, 0, 0).sum, { x: 0, y: 0 });
  assert.deepEqual(combine(pair, 0, 1).sum, pair.b);
});

test("小数の項が打ち消し合うときだけ誤差を取り除く", () => {
  const pair = { a: { x: 0.1, y: -0.1 }, b: { x: -0.3, y: 0.31 } };
  const { sum } = combine(pair, 3, 1);
  assert.equal(sum.x, 0);
  assert.ok(Math.abs(sum.y - 0.01) < 1e-12);
});

test("2 方向なら旗に届くが、平行にすると届く点が直線上に限られる", () => {
  const a = { x: 2, y: 1 };
  const field = reachable({ a, b: { x: -1, y: 2 } });
  assert.equal(field.points.length, 169);
  assert.ok(field.points.some(p => p.x === 5 && p.y === 0));
  assert.ok(reachable({ a, b: a }).points.every(p => p.x === 2 * p.y));
});
