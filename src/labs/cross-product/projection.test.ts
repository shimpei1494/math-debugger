import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateCrossProduct } from "./calculation.ts";
import { projectScene, rotate } from "./projection.ts";

test("カメラを回転しても4頂点と外積が表示領域に収まる", () => {
  for (const angle of [0, 1, 60, 90, 145, 180]) {
    for (const yaw of [-90, 0, 33, 90, 180]) {
      for (const elevation of [15, 52, 78]) {
        for (const reversed of [true, false]) {
          const scene = projectScene(calculateCrossProduct(angle, reversed), { yaw, elevation });
          for (const p of [scene.origin, scene.a, scene.b, scene.corner, scene.normal]) {
            assert.ok(p.x > 30 && p.x < 430 && p.y > 25 && p.y < 235);
          }
        }
      }
    }
  }
});

test("順序を交換すると画面上の縮尺を保って紫の矢印が反転する", () => {
  const view = { yaw: 33, elevation: 52 };
  const first = projectScene(calculateCrossProduct(60), view);
  const second = projectScene(calculateCrossProduct(60, true), view);
  const length = (scene: typeof first) => Math.hypot(scene.a.x - scene.origin.x, scene.a.y - scene.origin.y);
  assert.ok(Math.abs(length(first) - length(second)) < 1e-10);
  assert.ok(first.normal.y < first.origin.y);
  assert.ok(second.normal.y > second.origin.y);
  assert.equal(rotate(view, 0, 100).elevation, 78);
  assert.equal(rotate(view, 0, -100).elevation, 15);
});
