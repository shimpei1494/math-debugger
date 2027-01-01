import { createMemo } from "solid-js";
import { lengthA, lengthB } from "../../math/vectorPair";
import { AngleControls } from "../shared/AngleControls";
import { Formula } from "../shared/Formula";
import { createLab, type LabProps } from "../shared/createLab";
import { StepPanel } from "../shared/StepPanel";
import styles from "../shared/lab.module.css";
import { calculateDotProduct } from "./calculation";
import { expressions, formula, titles } from "./formulas";
import { steps, type Step } from "./steps";
import { VectorDiagram } from "./VectorDiagram";

function explain(step: Step, dot: number) {
  if (step === "products") return "A の y 成分が 0 なので、y 方向の積は常に 0 です。";
  if (step === "sum") return "2 つの積を足すと、x 方向の積だけが残ります。";
  if (step === "projection") return "内積を A の長さで割ると、B の水平成分に戻ります。";
  if (dot === 0) return "直交！ B の A 方向の成分が 0 になりました。";
  return dot > 0
    ? "B の水平成分は右向き。内積は正です。"
    : "B の水平成分は左向き。内積は負です。";
}

export function DotProductLab(props: LabProps) {
  const lab = createLab(props, steps);
  const calculation = createMemo(() => calculateDotProduct(props.angle));

  return (
    <article class={styles.lab}>
      <h1>内積が 0 になるのはいつ？</h1>
      <p class={styles.intro}>長さ {lengthA} の <b>A</b> を固定して、長さ {lengthB} の <em>B</em> の先端をドラッグしてみよう。</p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="ベクトルの操作">
          <VectorDiagram angle={props.angle} calculation={calculation()} step={lab.step()} onAngleChange={lab.changeAngle} />
          <AngleControls id={lab.angleId} angle={props.angle} onChange={lab.changeAngle} onReset={lab.reset} />
        </section>
        <StepPanel
          steps={steps}
          titles={titles}
          formula={(step, reached) => reached ? formula(step, calculation()) : <Formula tex={expressions[step]} />}
          playback={lab.playback()}
          onSeek={lab.seek}
          onToggle={lab.toggle}
        />
      </div>
      <section class={styles.result} aria-label="内積の計算結果">
        <div>
          <Formula tex={`A \\cdot B = ${lengthA} \\times ${lengthB} \\times \\cos(${props.angle}^\\circ) \\approx`} />
          <output for={lab.angleId}>{calculation().dot.toFixed(2)}</output>
        </div>
        <p aria-live="polite">{explain(lab.step(), calculation().dot)}</p>
      </section>
    </article>
  );
}
