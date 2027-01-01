import { createMemo, createSignal } from "solid-js";
import { magnitude } from "../../math/vectorPair";
import { ComponentInput, InputError } from "../shared/ComponentInput";
import { createLab, initialPair, type LabProps } from "../shared/createLab";
import { Formula } from "../shared/Formula";
import { coordinates, numberText } from "../shared/numbers";
import { StepPanel } from "../shared/StepPanel";
import { colors, VectorPlane, type Arrow } from "../shared/VectorPlane";
import { steps, transform, transforms, type Matrix, type Step } from "./calculation";
import { MatrixGuide } from "./MatrixGuide";
import styles from "../shared/lab.module.css";
import css from "./matrix.module.css";

const titles = {
  input: "行列とベクトルを読む",
  x: "1 行目から x′ を求める",
  y: "2 行目から y′ を求める",
  result: "変換後のベクトルを描く",
};
const presets = [
  ["rotate", "90°回転", "原点を中心に、長さを保って反時計回りに 90° 回転します。"],
  ["enlarge", "2倍", "向きは同じで、長さが 2 倍になります。"],
  ["shrink", "半分", "向きは同じで、長さが半分になります。"],
  ["reflect", "x軸反転", "x 軸を鏡にして、y 成分だけ符号を反転します。"],
  ["identity", "単位行列", "単位行列を掛けても、ベクトルは変わりません。"],
] as const;
const axes = ["x", "y"] as const;
const factor = (n: number) => n < 0 ? `(${numberText(n)})` : numberText(n);

export default function MatrixTransformLab(props: LabProps) {
  const lab = createLab(props, steps);
  const [matrix, setMatrix] = createSignal<Matrix>(transforms.rotate);
  const a = () => props.input.pair.a;
  const result = createMemo(() => transform(matrix(), a()));
  const preset = createMemo(() => presets.find(([key]) =>
    axes.every(row => axes.every(col => matrix()[row][col] === transforms[key][row][col]))
  ));

  function changeMatrix(next: Matrix) {
    setMatrix(next);
    lab.rewind();
  }

  function expression(step: Step, reached: boolean) {
    const { x, y } = matrix();
    switch (step) {
      case "input":
        return `M=\\begin{bmatrix}${x.x}&${x.y}\\\\${y.x}&${y.y}\\end{bmatrix},\\; A=\\begin{bmatrix}${a().x}\\\\${a().y}\\end{bmatrix}`;
      case "x":
      case "y": {
        if (!reached) return step === "x" ? "x'=m_{11}x + m_{12}y" : "y'=m_{21}x + m_{22}y";
        const row = matrix()[step];
        return `${step}'=${row.x}\\times${factor(a().x)} + ${factor(row.y)}\\times${factor(a().y)} = ${numberText(result()[step])}`;
      }
      case "result":
        return reached ? `A'=MA=${coordinates(result())}` : "A'=MA=(x',y')";
    }
  }

  function explain() {
    const step = lab.step();
    if (step === "x" || step === "y") {
      return `${step === "x" ? 1 : 2} 行目と A の内積が、変換後の ${step} 成分 ${numberText(result()[step])} です。`;
    }
    if (!magnitude(a())) return "ゼロベクトルは、どの行列を掛けても原点のままです。";
    if (!magnitude(result())) return "両方の行と A の内積が 0 になり、終点は原点に移ります。";
    return preset()?.[2] ?? "各行と A の内積を、上から順に x′、y′ として並べます。";
  }

  const arrows = createMemo<Arrow[]>(() => {
    const input = { to: a(), label: "A", color: colors.a, faint: lab.step() === "x" || lab.step() === "y" };
    const output = { to: result(), label: "A′", color: colors.result };
    // 拡大・縮小で重なるときは短い方の矢印を手前に置く。
    return magnitude(a()) >= magnitude(result()) ? [input, output] : [output, input];
  });

  return (
    <article class={styles.lab}>
      <h1 class={css.title}>行列を掛けると、どう動く？</h1>
      <p class={styles.intro}>行列 M を変えて、<b>元の A</b> と <strong class={css.after}>変換後の A′</strong> の向きや長さを比べよう。</p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="行列変換の操作">
          <VectorPlane arrows={arrows()} label={`A = ${coordinates(a())}、変換後の A′ = ${coordinates(result())}`}
            guide={plane => <MatrixGuide plane={plane} a={a()} result={result()} step={lab.step()} rotation={preset()?.[0] === "rotate"} />} />
          <div class={styles.vectorControls}>
            <div class={css.presets} role="group" aria-label="変換の種類">
              {presets.map(([key, label]) =>
                <button type="button" aria-pressed={preset()?.[0] === key ? "true" : "false"}
                  onClick={() => changeMatrix(transforms[key])}>{label}</button>
              )}
            </div>
            <div class={css.editor}>
              <strong>M</strong>
              <div class={css.brackets} role="group" aria-label="行列 M">
                {axes.map((row, i) =>
                  <div class={css.row} data-active={lab.step() === row ? "true" : undefined}>
                    {axes.map((col, j) =>
                      <ComponentInput label={`M の ${i + 1} 行 ${j + 1} 列`} value={matrix()[row][col]}
                        onEdit={n => {
                          if (n === undefined) return lab.rewind();
                          changeMatrix({ ...matrix(), [row]: { ...matrix()[row], [col]: n } });
                        }} />
                    )}
                  </div>
                )}
              </div>
              <span>×</span>
              <b>A</b>
              <div class={css.brackets} role="group" aria-label="ベクトル A">
                {axes.map(axis =>
                  <ComponentInput label={`A の ${axis} 成分`} value={a()[axis]}
                    onEdit={n => {
                      if (n === undefined) return lab.rewind();
                      lab.edit({ pair: { ...props.input.pair, a: { ...a(), [axis]: n } } });
                    }} />
                )}
              </div>
              <button type="button" onClick={() => {
                setMatrix(transforms.rotate);
                lab.edit({ pair: { ...props.input.pair, a: initialPair.a } });
              }}>リセット</button>
            </div>
            <InputError />
          </div>
        </section>
        <StepPanel steps={steps} titles={titles}
          formula={(step, reached) => <Formula tex={expression(step, reached)} />}
          playback={lab.playback()} onSeek={lab.seek} onToggle={lab.toggle} />
      </div>
      <section class={styles.result} aria-label="行列変換の結果">
        <div>
          <Formula tex="A'=MA=" />
          <output aria-label="変換後のベクトル">{coordinates(result())}</output>
        </div>
        <p aria-live="polite">{explain()}</p>
      </section>
    </article>
  );
}
