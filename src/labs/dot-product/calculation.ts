export const lengthA = 3;
export const lengthB = 2;

// A = (lengthA, 0) を固定する教材。B の x 成分がそのまま A 方向の符号付き射影になる。
export function calculateDotProduct(angleDegrees: number) {
  if (!Number.isFinite(angleDegrees) || angleDegrees < 0 || angleDegrees > 180) {
    throw new RangeError("Expected an angle between 0 and 180 degrees");
  }

  const radians = (angleDegrees * Math.PI) / 180;
  // 軸上の点では三角関数の丸め誤差を符号判定や図に持ち込まない。
  const b = {
    x: angleDegrees === 90 ? 0 : lengthB * Math.cos(radians),
    y: angleDegrees === 180 ? 0 : lengthB * Math.sin(radians),
  };

  const products = { x: lengthA * b.x, y: 0 * b.y };
  const dot = products.x + products.y;
  const projection = dot / lengthA;
  return { b, products, dot, projection };
}

export type DotProduct = ReturnType<typeof calculateDotProduct>;

// 原点では方向が定まらない。水平軸より下へのドラッグは半円の端に留める。
export function angleFromDirection(x: number, y: number): number | undefined {
  if (x === 0 && y <= 0) return undefined;
  return Math.round(Math.atan2(Math.max(0, y), x) * 180 / Math.PI);
}
