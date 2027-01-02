import { createMemo, Show } from "solid-js";
import { dotComponents, lengthA, lengthB, magnitude } from "../../math/vectorPair";
import { VectorControls } from "../shared/VectorControls";
import { VectorPlane, colors, type Arrow } from "../shared/VectorPlane";
import { coordinates, numberText } from "../shared/numbers";
import { Formula } from "../shared/Formula";
import { createLab, type LabProps } from "../shared/createLab";
import { StepPanel } from "../shared/StepPanel";
import styles from "../shared/lab.module.css";
import { calculateDotProduct } from "./calculation";
import { componentFormula, expressions, formula, titles } from "./formulas";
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

export default function DotProductLab(props: LabProps) {
  const lab = createLab(props, steps);
  const calculation = createMemo(() => calculateDotProduct(props.input.angle));

  // 射影を比較中は、入力を変えても射影の図を残す。
  const edit: typeof lab.edit = patch => {
    if (patch?.mode || lab.step() !== "projection") lab.edit(patch);
    else if (patch) props.onChange(patch);
  };
  const custom = () => props.input.mode === "components";
  const components = createMemo(() => dotComponents(props.input.pair));

  const arrows = createMemo<Arrow[]>(() => {
    const { a, b } = props.input.pair;
    const { foot } = components();
    const lines: Arrow[] = [
      { to: a, label: "A", color: colors.a },
      { to: b, label: "B", color: colors.b },
    ];
    if (foot && lab.step() === "projection") {
      lines.push({ from: b, to: foot, label: "", color: colors.b, dashed: true },
                 { to: foot, label: "P", color: colors.result });
    }
    return lines;
  });

  function componentHint() {
    const { dot, projection } = components();
    if (projection === null) return "A がゼロベクトルなので、A 方向への射影は定義できません。";
    if (magnitude(props.input.pair.b) === 0) return "B はゼロベクトルです。角度は定義されませんが、内積は 0 です。";
    if (dot === 0) return "2 本は直交しています。B を A 方向に射影すると原点に重なります。";
    if (lab.step() === "projection") return "P は射影の終点です。符号は A と同じ向きなら正、逆なら負です。";
    return dot > 0 ? "なす角は 90° より小さく、内積は正です。" : "なす角は 90° より大きく、内積は負です。";
  }

  return (
    <article class={styles.lab}>
      <h1>内積が 0 になるのはいつ？</h1>
      <p class={styles.intro}><Show when={!custom()} fallback="A と B の成分を変えて、2 つの積が打ち消し合う条件を探そう。">長さ {lengthA} の <b>A</b> を固定して、長さ {lengthB} の <em>B</em> の先端をドラッグしてみよう。</Show></p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="ベクトルの操作">
          <Show when={custom()} fallback={
            <VectorDiagram angle={props.input.angle} calculation={calculation()} step={lab.step()} onAngleChange={angle => edit({ angle })} />
          }>
            <VectorPlane arrows={arrows()} label={`A = ${coordinates(props.input.pair.a)}、B = ${coordinates(props.input.pair.b)}、内積 ${numberText(components().dot)}`} />
          </Show>
          <VectorControls id={lab.angleId} input={props.input} onChange={edit} onReset={lab.reset} />
        </section>
        <StepPanel
          steps={steps}
          titles={titles}
          formula={(step, reached) => {
            if (custom()) return componentFormula(step, reached, props.input.pair, components());
            return reached ? formula(step, calculation()) : <Formula tex={expressions[step]} />;
          }}
          playback={lab.playback()}
          onSeek={lab.seek}
          onToggle={lab.toggle}
        />
      </div>
      <section class={styles.result} aria-label="内積の計算結果">
        <div>
          <Formula tex={custom() ? "A \\cdot B = A_x B_x + A_y B_y =" : `A \\cdot B = ${lengthA} \\times ${lengthB} \\times \\cos(${props.input.angle}^\\circ) \\approx`} />
          <output>{custom() ? numberText(components().dot) : calculation().dot.toFixed(2)}</output>
        </div>
        <p aria-live="polite">{custom() ? componentHint() : explain(lab.step(), calculation().dot)}</p>
      </section>
    </article>
  );
}
