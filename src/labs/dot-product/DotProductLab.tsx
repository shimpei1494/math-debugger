import { createMemo, createSignal, createUniqueId } from "solid-js";
import { calculateDotProduct, lengthA, lengthB } from "./calculation";
import { VectorDiagram } from "./VectorDiagram";
import styles from "./dot-product.module.css";

const initialAngle = 60;

function explain(dot: number) {
  if (dot === 0) return "直交！ B の A 方向の成分が 0 になりました。";
  return dot > 0
    ? "B の水平成分は右向き。内積は正です。"
    : "B の水平成分は左向き。内積は負です。";
}

export function DotProductLab() {
  const angleId = createUniqueId();
  const [angle, setAngle] = createSignal(initialAngle);
  const calculation = createMemo(() => calculateDotProduct(angle()));

  return (
    <article class={styles.lab}>
      <h1>内積が 0 になるのはいつ？</h1>
      <p>長さ {lengthA} の <b>A</b> を固定して、長さ {lengthB} の <em>B</em> を回してみよう。</p>
      <VectorDiagram b={calculation().b} />
      <section class={styles.controls} aria-label="内積の計算">
        <label for={angleId}>角度 θ　{angle()}°</label>
        <input
          id={angleId}
          type="range"
          min="0"
          max="180"
          value={angle()}
          onInput={event => setAngle(event.currentTarget.valueAsNumber)}
        />
        <div>
          {lengthA} × {lengthB} × cos({angle()}°) = <output for={angleId}>{calculation().dot.toFixed(2)}</output>
        </div>
        <p>{explain(calculation().dot)}</p>
        <button type="button" onClick={() => setAngle(90)}>直交させる</button>
        <button type="button" onClick={() => setAngle(initialAngle)}>リセット</button>
      </section>
    </article>
  );
}
