import { Formula } from "../shared/Formula";
import { numberText, coordinates } from "../shared/numbers";
import { lengthA, type VectorPair, type dotComponents } from "../../math/vectorPair";
import type { DotProduct } from "./calculation";
import type { Step } from "./steps";
import styles from "./dot-product.module.css";

export const titles = {
  components: "ベクトルの成分を読む",
  products: "同じ軸の成分を掛ける",
  sum: "積を足し合わせる",
  projection: "A 方向の射影で確かめる",
};

export const expressions = {
  components: "A=(A_x,A_y)\\quad B=(B_x,B_y)",
  products: "A_x \\times B_x \\quad A_y \\times B_y",
  sum: "A \\cdot B = A_x B_x + A_y B_y",
  projection: "\\frac{A \\cdot B}{|A|} = B_x",
};

export function formula(step: Step, { b, products, dot, projection }: DotProduct) {
  switch (step) {
    case "components":
      return <>
        A = ({lengthA}, 0)　B ≈ (<span class={styles.horizontal}>{b.x.toFixed(2)}</span>,{" "}
        <span class={styles.vertical}>{b.y.toFixed(2)}</span>)
      </>;
    case "products":
      return <>
        <span class={styles.horizontal}>{lengthA} × Bₓ ≈ {products.x.toFixed(2)}</span>{"　"}
        <span class={styles.vertical}>0 × Bᵧ = {products.y}</span>
      </>;
    case "sum":
      return <>
        <span class={styles.horizontal}>{products.x.toFixed(2)}</span> + <span class={styles.vertical}>{products.y}</span> ={" "}
        <span class={styles.total}>{dot.toFixed(2)}</span>
      </>;
    case "projection":
      return <>(A · B) ÷ |A| = <span class={styles.horizontal}>Bₓ ≈ {projection.toFixed(2)}</span></>;
  }
}

export function componentFormula(
  step: Step, reached: boolean, { a, b }: VectorPair,
  { products, dot, projection }: ReturnType<typeof dotComponents>,
) {
  if (step === "projection") {
    if (projection === null) return "A がゼロのため定義できません";
    const ratio = "\\frac{A \\cdot B}{|A|}";
    return <Formula tex={reached ? `${ratio} \\approx ${numberText(projection)}` : ratio} />;
  }
  if (!reached) return <Formula tex={expressions[step]} />;
  const x = numberText(products.x), y = numberText(products.y);
  switch (step) {
    case "components": return <Formula tex={`A=${coordinates(a)},\\;B=${coordinates(b)}`} />;
    case "products": return <Formula tex={`A_x B_x=${x},\\; A_y B_y=${y}`} />;
    case "sum": return <Formula tex={`${x} + (${y}) = ${numberText(dot)}`} />;
  }
}
