import assert from "node:assert/strict";
import { test } from "node:test";
import { anglePair, dotComponents } from "../../math/vectorPair.ts";
import { lightDirection, sameShadow, snap } from "./shadow.ts";

test("水平、垂直、斜めのどの基準でも、影を固定した移動は内積を保つ", () => {
  const b = { x: 1, y: 1.73 };
  for (const a of [{x:3,y:0}, {x:0,y:2}, {x:2.4,y:1.8}, {x:-0.17,y:1.03}]) {
    const next = sameShadow({a,b}, 3.4, 2.1);
    assert.ok(next && Math.abs(next.x) <= 3.4 && Math.abs(next.y) <= 2.1);
    assert.notDeepEqual(next, b);
    const before = dotComponents({a,b}).dot;
    assert.ok(Math.abs(dotComponents({a,b:next}).dot - before) < 1e-12);
  }
  assert.equal(sameShadow({a:{x:0,y:0}, b}, 4, 3), null);
});

test("直角に近い点だけを小数 2 桁で表現できる垂線上に吸着させる", () => {
  const a = { x: 2.4, y: 1.8 };
  const b = snap(a, { x: -0.91, y: 1.17 }, 0.1);
  assert.equal(dotComponents({ a, b }).dot, 0);
  assert.deepEqual(snap(a, {x: 1, y: 1}, 0.1), {x: 1, y: 1});
});

test("球の明るさは向きで決まり、光源が裏側ならゼロになる", () => {
  assert.equal(lightDirection(anglePair(0))?.brightness, 1);
  assert.ok(Math.abs(lightDirection(anglePair(60))!.brightness - .5) < 1e-12);
  assert.equal(lightDirection(anglePair(90))?.brightness, 0);
  assert.equal(lightDirection(anglePair(120))?.brightness, 0);
  assert.equal(lightDirection({ a: {x:1,y:0}, b: {x:0,y:0} }), null);
});

test("角度から求めた成分を丸めて影がずれることがない", () => {
  for (let i = 0; i <= 180; i++) {
    const pair = anglePair(i);
    const b = sameShadow(pair, 3.4, 2.1);
    assert.ok(b);
    assert.ok(Math.abs(dotComponents({...pair, b}).dot - dotComponents(pair).dot) < 1e-12);
  }
});
