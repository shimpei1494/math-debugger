import { createMemo } from "solid-js";
import { sameMatrix, transforms } from "../../math/matrix";
import { magnitude } from "../../math/vectorPair";
import { createLab, type LabProps } from "../shared/createLab";
import { InputError } from "../shared/ComponentInput";
import { MatrixFields } from "../shared/MatrixFields";
import { Formula } from "../shared/Formula";
import { coordinates, numberText } from "../shared/numbers";
import { StepPanel } from "../shared/StepPanel";
import { colors, VectorPlane, type Arrow, type Plane } from "../shared/VectorPlane";
import { determinant, steps, swapColumns, type Step } from "./calculation";
import styles from "../shared/lab.module.css";
import css from "../shared/matrix.module.css";
import area from "./determinant.module.css";

const presets = [
  ["stretch", "面積3倍"], ["shear", "せん断"], ["reflect", "反転"],
  ["collapse", "一直線"], ["identity", "単位行列"],
] as const;
const titles = {
  columns: "2 本の列ベクトルを読む",
  products: "対角線上の要素を掛ける",
  difference: "2 つの積の差を取る",
  area: "面積と向きを確かめる",
};
const one = { x: 1, y: 1 };
const factor = (n: number) => n < 0 ? `(${numberText(n)})` : numberText(n);

export default function DeterminantLab(props: LabProps) {
  const lab = createLab(props, steps);
  const matrix = () => props.input.matrix;
  const result = createMemo(() => determinant(matrix()));
  const direction = () => result().det > 0 ? "反時計回り" : result().det < 0 ? "時計回り" : "向きなし";

  function expression(step: Step, reached: boolean) {
    const { x, y } = matrix();
    const { u, v, main, other, det, area } = result();
    switch (step) {
      case "columns": return `u=${coordinates(u)},\\; v=${coordinates(v)}`;
      case "products": return reached
        ? `${x.x}\\times${factor(y.y)}=${numberText(main)},\\; ${x.y}\\times${factor(y.x)}=${numberText(other)}`
        : "u_x v_y,\\;u_y v_x";
      case "difference": return reached
        ? `\\det M=${numberText(main)}-${factor(other)}=${numberText(det)}`
        : "\\det M=u_x v_y-u_y v_x";
      case "area": return reached
        ? `S=|\\det M|=${numberText(area)}`
        : "S=|\\det M|";
    }
  }

  function explain() {
    const { u, v, det, area } = result();
    if (det === 0) return magnitude(u) || magnitude(v)
      ? "2 本の列が同じ直線上にあり、正方形は線分になります。面積は 0 です。"
      : "すべての点が原点に移るので、面積は 0 です。";
    switch (lab.step()) {
      case "columns": return "単位正方形の横と縦の辺が、行列の第 1 列 u と第 2 列 v に移ります。";
      case "products": return "左上と右下の積から、右上と左下の積を引く準備をします。";
      case "difference": return "行列式は外積 u × v の z 成分です。列を交換すると符号が反転します。";
      case "area": return `面積は ${numberText(area)} 倍。u から v へは${direction()}で、向きは${det < 0 ? "反転します。" : "保たれます。"}`;
    }
  }

  const arrows = createMemo<Arrow[]>(() => {
    const { u, v } = result();
    const first = { to: u, label: "u", color: colors.a };
    const second = { to: v, label: "v", color: colors.b };
    return magnitude(u) < magnitude(v) ? [second, first] : [first, second];
  });

  function shapes({ x, y }: Plane) {
    const { u, v, corner, det } = result();
    const points = [{ x: 0, y: 0 }, u, corner, v].map(p => `${x(p.x)},${y(p.y)}`).join(" ");
    const color = det < 0 ? "#fa96b0" : colors.result;
    return (
      <g>
        <polygon points={points} stroke={color} stroke-width="2"
          fill={color} fill-opacity={lab.step() === "area" ? 0.4 : 0.23} />
        <rect x={x(0)} y={y(1)} width={x(1) - x(0)} height={y(0) - y(1)}
          stroke="#d5e1f2" stroke-width="1.6" stroke-dasharray="5 4" fill="#d5e1f2" fill-opacity=".06" />
      </g>
    );
  }

  return (
    <article class={styles.lab}>
      <h1 class={css.title}>面積と向きはどう変わる？</h1>
      <p class={styles.intro}>破線の正方形と、<b>第 1 列 u</b> と <em>第 2 列 v</em> が作る平行四辺形を比べよう。</p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="行列式の操作">
          <VectorPlane arrows={arrows()} bounds={[one, result().corner]} background={shapes}
            label={`u = ${coordinates(result().u)}、v = ${coordinates(result().v)}、面積 ${numberText(result().area)}、${direction()}`} />
          <div class={area.legend}>
            <span>単位正方形</span>
            <strong>面積 {numberText(result().area)}</strong>
            <span>{direction()}</span>
          </div>
          <div class={styles.vectorControls}>
            <div class={css.presets} role="group" aria-label="行列の例">
              {presets.map(([key, label]) =>
                <button type="button" aria-pressed={sameMatrix(matrix(), transforms[key]) ? "true" : "false"}
                  onClick={() => lab.edit({ matrix: transforms[key] })}>{label}</button>
              )}
            </div>
            <div class={area.editor} data-step={lab.step()}>
              <strong>M</strong>
              <MatrixFields matrix={matrix()} onEdit={next => next ? lab.edit({ matrix: next }) : lab.rewind()} />
              <div class={area.actions}>
                <button type="button" onClick={() => lab.edit({ matrix: swapColumns(matrix()) })}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6H17L13 2M18 14H3L7 18" /></svg>
                  列を交換
                </button>
                <button type="button" onClick={() => lab.edit({ matrix: transforms.rotate })}>リセット</button>
              </div>
            </div>
            <InputError />
          </div>
        </section>
        <StepPanel steps={steps} titles={titles}
          formula={(step, reached) => <Formula tex={expression(step, reached)} />}
          playback={lab.playback()} onSeek={lab.seek} onToggle={lab.toggle} />
      </div>
      <section class={styles.result} aria-label="行列式の計算結果">
        <div>
          <Formula tex={"\\det M = (u \\times v)_z ="} />
          <output aria-label="行列式">{numberText(result().det)}</output>
        </div>
        <p aria-live="polite">{explain()}</p>
      </section>
    </article>
  );
}
