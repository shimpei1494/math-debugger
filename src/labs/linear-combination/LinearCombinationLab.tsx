import { createMemo } from "solid-js";
import { createLab, initialPair, type LabProps } from "../shared/createLab";
import { VectorControls } from "../shared/VectorControls";
import { VectorPlane, colors, type Arrow } from "../shared/VectorPlane";
import { StepPanel } from "../shared/StepPanel";
import { Formula } from "../shared/Formula";
import { coordinates, numberText } from "../shared/numbers";
import { combine, steps, type Step } from "./calculation";
import styles from "../shared/lab.module.css";
import css from "./linear.module.css";

const titles = {
  first: "A を s 倍する",
  second: "B を t 倍する",
  move: "矢印の先端に移す",
  sum: "対応する成分を足す",
};

export default function LinearCombinationLab(props: LabProps) {
  const lab = createLab(props, steps);
  const s = () => props.input.factors.s;
  const t = () => props.input.factors.t;
  const result = createMemo(() => combine(props.input.pair, s(), t()));

  function reset() {
    lab.edit({ factors: { s: 1, t: 1 }, pair: initialPair });
  }

  function expression(step: Step, reached: boolean) {
    const { first, second, sum } = result();
    switch (step) {
      case "first": return `sA = ${s()} A = ${coordinates(first)}`;
      case "second": return reached ? `tB = ${t()} B = ${coordinates(second)}` : "tB = (tB_x,tB_y)";
      case "move": return reached ? `${coordinates(first)} \\to ${coordinates(sum)}` : "sA \\to sA+tB";
      case "sum": return reached ? `C = ${coordinates(first)} + ${coordinates(second)}` : "C=sA+tB";
    }
  }

  function explain() {
    const { first, second, sum } = result();
    if (!sum.x && !sum.y) return "合計はゼロベクトルです。終点が原点に重なります。";
    switch (lab.step()) {
      case "first":
      case "second": {
        const isFirst = lab.step() === "first";
        const k = isFirst ? s() : t();
        const scaled = isFirst ? first : second;
        if (!scaled.x && !scaled.y) return "この項はゼロベクトルなので、足しても終点は変わりません。";
        return `${isFirst ? "A" : "B"} の長さを ${Math.abs(k)} 倍にし、向きは${k < 0 ? "反転させます。" : "そのままにします。"}`;
      }
      case "move": return "オレンジの tB を平行移動して、sA の先端につなぎます。";
      case "sum": return "原点と最後の点を結ぶ紫の矢印が、線形結合 C です。";
    }
  }

  const arrows = createMemo<Arrow[]>(() => {
    const { first, second, sum } = result();
    const step = lab.step();
    const moved = step === "move" || step === "sum";
    const lines: Arrow[] = [];
    const { a, b } = props.input.pair;
    if (s() !== 1) lines.push({ to: a, label: "A", color: colors.a, faint: true, dashed: true });
    if (t() !== 1) lines.push({ to: b, label: "B", color: colors.b, faint: true, dashed: true });
    lines.push(
      { to: first, label: "sA", color: colors.a },
      { to: second, label: "tB", color: colors.b, faint: moved || step === "first" },
      { from: first, to: sum, label: moved ? "tB" : "", color: colors.b, dashed: !moved },
      { from: second, to: sum, label: "", color: colors.a, dashed: true, faint: true },
      { to: sum, label: "C", color: colors.result, faint: step !== "sum" },
    );
    return lines;
  });

  return (
    <article class={styles.lab}>
      <h1>係数を変えると、どこに届く？</h1>
      <p class={styles.intro}><b>sA</b> と <em>tB</em> をつないで、紫の矢印 C がどこを指すか確かめよう。</p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="線形結合の操作">
          <VectorPlane arrows={arrows()} label={`sA = ${coordinates(result().first)}、tB = ${coordinates(result().second)}、C = ${coordinates(result().sum)}`} />
          <div class={css.factors}>
            {(["s", "t"] as const).map(name => {
              const value = name === "s" ? s : t;
              const set = (n: number) => lab.edit({ factors: { ...props.input.factors, [name]: n } });
              return (
                <label>
                  <span>係数 {name}<strong>{numberText(value())}</strong></span>
                  <input type="range" aria-label={`係数 ${name}`} min="-3" max="3" step="0.5" value={value()}
                    onInput={event => { set(event.currentTarget.valueAsNumber); }} />
                  <span aria-hidden="true">−3 <span>0</span> 3</span>
                </label>
              );
            })}
          </div>
          <VectorControls componentsOnly id={lab.angleId} input={props.input} onChange={lab.edit} onReset={reset} />
        </section>
        <StepPanel steps={steps} titles={titles}
          formula={(step, reached) => <Formula tex={expression(step, reached)} />}
          playback={lab.playback()} onSeek={lab.seek} onToggle={lab.toggle} />
      </div>
      <section class={styles.result} aria-label="線形結合の結果">
        <div>
          <Formula tex={`C = ${s()}A ${t() < 0 ? "-" : "+"} ${Math.abs(t())}B =`} />
          <output aria-label="合成ベクトル">{coordinates(result().sum)}</output>
        </div>
        <p aria-live="polite">{explain()}</p>
      </section>
    </article>
  );
}
