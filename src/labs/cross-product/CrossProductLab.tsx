import { createMemo, createSignal } from "solid-js";
import { lengthA, lengthB } from "../../math/vectorPair";
import { AngleControls } from "../shared/AngleControls";
import { Formula } from "../shared/Formula";
import { createLab, type LabProps } from "../shared/createLab";
import { StepPanel } from "../shared/StepPanel";
import styles from "../shared/lab.module.css";
import { calculateCrossProduct, steps, type Step } from "./calculation";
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
  const result = createMemo(() => calculateCrossProduct(props.angle, reversed()));
  const order = () => reversed() ? "B × A" : "A × B";

  function expression(step: Step, reached: boolean) {
    const { b, z, area } = result();
    const product = reversed() ? "B \\times A" : "A \\times B";
    switch (step) {
      case "plane":
        return `A=(${lengthA},0,0),\\; B \\approx (${b.x.toFixed(2)},${b.y.toFixed(2)},0)`;
      case "determinant": {
        const terms = reversed() ? "B_x A_y - B_y A_x" : "A_x B_y - A_y B_x";
        return `z = ${terms}` + (reached ? ` \\approx ${z.toFixed(2)}` : "");
      }
      case "direction":
        return `${product} ` + (reached ? `\\approx (0, 0, ${z.toFixed(2)})` : "= (0,0,z)");
      case "area":
        return `S = |${product}| = |z|` + (reached ? ` \\approx ${area.toFixed(2)}` : "");
    }
  }

  function explain() {
    if (result().area === 0) return "平行なので面積は 0。外積はゼロベクトルで、向きはありません。";
    switch (lab.step()) {
      case "plane": return "青い平行四辺形の面積が、紫の矢印の長さと一致します。";
      case "determinant": return "A と B の z 成分は 0 なので、外積には z 成分だけが残ります。";
      case "direction": return reversed()
        ? "右手の指を B から A に曲げると、親指は −z 方向を指します。"
        : "右手の指を A から B に曲げると、親指は +z 方向を指します。";
      case "area": return `底辺は ${lengthA}、高さは約 ${result().b.y.toFixed(2)}。順序を変えても面積は同じです。`;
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
          <CrossDiagram result={result()} order={order()} step={lab.step()} view={view()} onViewChange={setView} />
          <AngleControls id={lab.angleId} angle={props.angle} onChange={lab.changeAngle} onReset={() => {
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
          <Formula tex={`S = ${lengthA} \\times ${lengthB} \\times \\sin(${props.angle}^\\circ) \\approx`} />
          <output for={lab.angleId} aria-label="面積">{result().area.toFixed(2)}</output>
        </div>
        <p aria-live="polite">{explain()}</p>
      </section>
    </article>
  );
}
