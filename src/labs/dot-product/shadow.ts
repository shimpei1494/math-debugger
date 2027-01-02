import { dotComponents, magnitude, scale, signedArea, type Vector, type VectorPair } from "../../math/vectorPair.ts";

export function editable(v: Vector): Vector {
  const component = (n: number) => Math.max(-10, Math.min(10, Math.round(n * 100) / 100));
  return { x: component(v.x), y: component(v.y) };
}

// 入力欄の精度 (0.01) のまま厳密に A と直交する最小の刻み。
function perpendicular(a: Vector) {
  const x = Math.round(100 * a.x), y = Math.round(100 * a.y);
  let i = Math.abs(x), j = Math.abs(y);
  while (j) [i, j] = [j, i % j];
  return { x: -y / (i || 1) / 100, y: x / (i || 1) / 100 };
}

export function snap(a: Vector, b: Vector, tolerance: number) {
  if (!magnitude(a)) return editable(b);
  const step = perpendicular(a);
  const k = Math.round(signedArea(a, b) / (magnitude(a) * magnitude(step)));
  const candidate = editable(scale(step, k));
  return Math.hypot(candidate.x - b.x, candidate.y - b.y) <= tolerance ? candidate : editable(b);
}

export function sameShadow({ a, b }: VectorPair, width: number, height: number): Vector | null {
  if (!magnitude(a)) return null;
  const step = perpendicular(a);
  const offset = signedArea(a, b) / magnitude(a);
  const sign = offset < 0 ? 1 : -1;
  const count = Math.max(1, Math.round((Math.abs(offset) + height * 0.52) / magnitude(step)));
  for (const dir of [sign, -sign]) {
    for (let k = count; k > 0; k--) {
      const x = b.x + dir * step.x * k, y = b.y + dir * step.y * k;
      if (Math.abs(x) > Math.min(width, 10) || Math.abs(y) > Math.min(height, 10)) continue;
      const point = editable({ x, y });
      // 角度入力で得た cos の値は小数 2 桁に丸めると内積が変わる。
      if (!a.y && Math.abs(point.x - b.x) > 1e-12) point.x = b.x;
      return point;
    }
  }
  return null;
}

// 法線を A、点から光源への向きを B としたときの拡散反射。
export function lightDirection({a,b}: VectorPair) {
  const size = magnitude(a) * magnitude(b);
  if (!size) return null;
  const x = dotComponents({a,b}).dot / size;
  return { x, y: signedArea(a,b) / size, brightness: Math.max(0, x) };
}
