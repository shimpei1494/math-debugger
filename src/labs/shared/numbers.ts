import type { Vector } from "../../math/vectorPair";

export function numberText(value: number) {
  return String(Number(value.toFixed(Math.abs(value) < 0.001 ? 7 : 4)));
}

export function coordinates(v: Vector) {
  return `(${numberText(v.x)}, ${numberText(v.y)})`;
}
