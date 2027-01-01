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
