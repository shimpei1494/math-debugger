import assert from "node:assert/strict";
import { test } from "node:test";
import { door, push } from "./door.ts";

test("軸やドアに沿って押してもトルクは生まれず、垂直に押すと最大になる", () => {
  assert.equal(door(push(0, 90)).torque, 0);
  for (const degrees of [-180, 0, 180]) assert.equal(door(push(3, degrees)).torque, 0);
  assert.equal(door(push(3, 90)).torque, 6);
  assert.equal(door(push(1.5, -90)).torque, -3);
  for (let angle = -180; angle <= 180; angle += 5) {
    const state = door(push(3, angle));
    assert.ok(Math.abs(state.force - 2) < 0.008);
    if (Math.abs(angle) !== 90) assert.ok(Math.abs(state.torque) < 6);
  }
});

test("傾いたドアでも角度はドアから見た力の向きになる", () => {
  const state = door({ a: { x: -1, y: 1 }, b: { x: 1, y: 1 } });
  assert.equal(state.angle, -90);
  assert.equal(state.torque, -2);
});
