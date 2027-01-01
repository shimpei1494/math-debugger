export const lengthA = 3;
export const lengthB = 2;

export function vectorB(angleDegrees: number) {
  if (!Number.isFinite(angleDegrees) || angleDegrees < 0 || angleDegrees > 180) {
    throw new RangeError("Expected an angle between 0 and 180 degrees");
  }

  const radians = (angleDegrees * Math.PI) / 180;
  // 軸上の点では三角関数の丸め誤差を符号判定や図に持ち込まない。
  return {
    x: angleDegrees === 90 ? 0 : lengthB * Math.cos(radians),
    y: angleDegrees === 180 ? 0 : lengthB * Math.sin(radians),
  };
}

export type Vector = { x: number; y: number };
export type VectorPair = { a: Vector; b: Vector };

export function anglePair(degrees: number): VectorPair {
  return { a: { x: lengthA, y: 0 }, b: vectorB(degrees) };
}

export function add(a: Vector, b: Vector): Vector {
  return { x: sumTerms(a.x, b.x), y: sumTerms(a.y, b.y) };
}

export function scale(v: Vector, k: number): Vector {
  return { x: k * v.x, y: k * v.y };
}

export function magnitude(v: Vector) {
  return Math.hypot(v.x, v.y);
}

// ほぼ同じ大きさの項が打ち消し合ったときだけ浮動小数点の誤差を除く。
export function sumTerms(x: number, y: number) {
  const sum = x + y;
  return Math.abs(sum) <= Number.EPSILON * (Math.abs(x) + Math.abs(y)) ? 0 : sum;
}

// xy 平面の外積の z 成分。u, v を列に持つ行列の行列式に等しい。
export function signedArea(u: Vector, v: Vector) {
  return sumTerms(u.x * v.y, -u.y * v.x);
}

export function dotComponents({ a, b }: VectorPair) {
  const products = { x: a.x * b.x, y: a.y * b.y };
  const dot = sumTerms(products.x, products.y);
  const length = magnitude(a);
  const projection = length === 0 ? null : dot / length;
  const foot = projection === null ? null : scale(a, projection / length);
  return { products, dot, projection, foot };
}
