import { dotComponents, magnitude, signedArea, type VectorPair } from "../../math/vectorPair.ts";

// ドアを水平に見た座標系での押す方向と、回転軸まわりのトルク。
export function door(pair: VectorPair) {
  const torque = signedArea(pair.a, pair.b);
  const radius = magnitude(pair.a);
  const force = magnitude(pair.b);
  const angle = Math.atan2(torque, dotComponents(pair).dot) * 180 / Math.PI;
  return { radius, force, angle, torque };
}

export function push(radius: number, degrees: number): VectorPair {
  const angle = degrees * Math.PI / 180;
  return {
    a: { x: radius, y: 0 },
    b: { x: Math.round(200 * Math.cos(angle)) / 100, y: Math.round(200 * Math.sin(angle)) / 100 },
  };
}
