import { createMemo, createSignal } from "solid-js";
import { lengthA, lengthB, magnitude } from "../../math/vectorPair";
import { VectorControls } from "../shared/VectorControls";
import { coordinates, numberText } from "../shared/numbers";
import { Formula } from "../shared/Formula";
import { createLab, type LabProps } from "../shared/createLab";
import { StepPanel } from "../shared/StepPanel";
import styles from "../shared/lab.module.css";
import { calculateCrossProduct, crossProduct, steps, type Step } from "./calculation";
import { CrossDiagram, initialView } from "./CrossDiagram";
import css from "./cross-product.module.css";

const titles = {
  plane: "平行四辺形を作る",
  determinant: "外積の z 成分を求める",
  direction: "右手の法則で向きを確認する",
  area: "外積の大きさから面積を求める",
};

export default function CrossProductLab(props: LabProps) {
  const lab = createLab(props, steps);
  const [reversed, setReversed] = createSignal(false);
  const [view, setView] = createSignal(initialView);
  const custom = () => props.input.mode === "components";
  const result = createMemo(() => custom()
    ? crossProduct(props.input.pair, reversed())
    : calculateCrossProduct(props.input.angle, reversed()));
  const order = () => reversed() ? "B × A" : "A × B";

  const format = (n: number) => custom() ? numberText(n) : n.toFixed(2);

  function expression(step: Step, reached: boolean) {
    const { a, b, z, area } = result();
    const product = reversed() ? "B \\times A" : "A \\times B";
    switch (step) {
      case "plane":
        if (custom()) return `A=${coordinates(a)},\\;B=${coordinates(b)}`;
        return `A=(${lengthA},0,0),\\; B \\approx (${b.x.toFixed(2)},${b.y.toFixed(2)},0)`;
      case "determinant": {
        const terms = reversed() ? "B_x A_y - B_y A_x" : "A_x B_y - A_y B_x";
        return `z = ${terms}` + (reached ? ` \\approx ${format(z)}` : "");
      }
      case "direction":
        return `${product} ` + (reached ? `\\approx (0, 0, ${format(z)})` : "= (0,0,z)");
      case "area":
        return `S = |${product}| = |z|` + (reached ? ` \\approx ${format(area)}` : "");
    }
  }

  function explain() {
    const { base, height, b } = result();
    if (height === null || magnitude(b) === 0) return "一方がゼロベクトルなので、外積もゼロベクトルです。";
    if (result().area === 0) return "平行なので面積は 0。外積はゼロベクトルで、向きはありません。";
    switch (lab.step()) {
      case "plane": return "青い平行四辺形の面積が、紫の矢印の長さと一致します。";
      case "determinant": return "A と B の z 成分は 0 なので、外積には z 成分だけが残ります。";
      case "direction": {
        const from = reversed() ? "B から A" : "A から B";
        return `右手の指を ${from} に曲げると、親指は ${result().z > 0 ? "+" : "−"}z 方向を指します。`;
      }
      case "area": return `底辺は約 ${numberText(base)}、高さは約 ${numberText(height)}。順序を変えても面積は同じです。`;
    }
  }

  return (
    <article class={styles.lab}>
      <h1>外積の向きと大きさは？</h1>
      <p class={styles.intro}>図をドラッグして視点を回し、<b>A</b> と <em>B</em> の順序を入れ替えてみよう。</p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="外積の操作">
          <div class={css.toolbar}>
            <button type="button" aria-label="順序を入れ替える" aria-pressed={reversed() ? "true" : "false"} onClick={() => {
              setReversed(value => !value);
              lab.rewind();
            }}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6H17L13 2M18 14H3L7 18" /></svg>
              {order()}
            </button>
            <span>{result().z === 0 ? "向きなし" : result().z > 0 ? "+z 方向" : "−z 方向"}</span>
            <button type="button" onClick={() => setView(initialView)}>視点を戻す</button>
          </div>
          <CrossDiagram result={result()} order={order()} format={format} step={lab.step()} view={view()} onViewChange={setView} />
          <VectorControls id={lab.angleId} input={props.input} onChange={lab.edit} onReset={() => {
            lab.reset();
            setReversed(false);
            setView(initialView);
          }} />
        </section>
        <StepPanel
          steps={steps}
          titles={titles}
          formula={(step, reached) => <Formula tex={expression(step, reached)} />}
          playback={lab.playback()}
          onSeek={lab.seek}
          onToggle={lab.toggle}
        />
      </div>
      <section class={styles.result} aria-label="平行四辺形の面積">
        <div>
          <Formula tex={custom() ? "S = |A_x B_y - A_y B_x| =" : `S = ${lengthA} \\times ${lengthB} \\times \\sin(${props.input.angle}^\\circ) \\approx`} />
          <output aria-label="面積">{format(result().area)}</output>
        </div>
        <p aria-live="polite">{explain()}</p>
      </section>
    </article>
  );
}
