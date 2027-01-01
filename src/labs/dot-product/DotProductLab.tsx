import { createEffect, createMemo, createSignal, createUniqueId } from "solid-js";
import { calculateDotProduct, lengthA, lengthB } from "./calculation";
import { advance, seek, start, stepDuration, steps, toggle, type Step } from "./playback";
import { StepPanel } from "./StepPanel";
import { VectorDiagram } from "./VectorDiagram";
import styles from "./dot-product.module.css";

const initialAngle = 60;

function explain(step: Step, dot: number) {
  if (step === "products") return "A の y 成分が 0 なので、y 方向の積は常に 0 です。";
  if (step === "sum") return "2 つの積を足すと、x 方向の積だけが残ります。";
  if (step === "projection") return "内積を A の長さで割ると、B の水平成分に戻ります。";
  if (dot === 0) return "直交！ B の A 方向の成分が 0 になりました。";
  return dot > 0
    ? "B の水平成分は右向き。内積は正です。"
    : "B の水平成分は左向き。内積は負です。";
}

export function DotProductLab() {
  const angleId = createUniqueId();
  const [angle, setAngle] = createSignal(initialAngle);
  const [playback, setPlayback] = createSignal(start);
  const step = () => steps[playback().index];
  const calculation = createMemo(() => calculateDotProduct(angle()));

  function changeAngle(degrees: number) {
    setAngle(degrees);
    setPlayback(start);
  }

  createEffect(
    () => playback(),
    state => {
      if (!state.playing) return;
      const timer = window.setTimeout(() => setPlayback(advance), stepDuration);
      return () => window.clearTimeout(timer);
    },
  );

  return (
    <article class={styles.lab}>
      <h1>内積が 0 になるのはいつ？</h1>
      <p class={styles.intro}>長さ {lengthA} の <b>A</b> を固定して、長さ {lengthB} の <em>B</em> の先端をドラッグしてみよう。</p>
      <div class={styles.workspace}>
        <section class={styles.graph} aria-label="ベクトルの操作">
          <VectorDiagram angle={angle()} calculation={calculation()} step={step()} onAngleChange={changeAngle} />
          <div class={styles.controls}>
            <div class={styles.settings}>
              <label for={angleId}>角度 θ <strong>{angle()}°</strong></label>
              <button type="button" onClick={() => changeAngle(90)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 2V17H18M3 11H9V17" /></svg>
                直交させる
              </button>
              <button type="button" onClick={() => changeAngle(initialAngle)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3V8H8M3 8a7 7 0 1 1 1 6" /></svg>
                リセット
              </button>
            </div>
            <input
              id={angleId}
              type="range"
              min="0"
              max="180"
              value={angle()}
              aria-valuetext={`${angle()}度`}
              style={{ "--position": `${angle() / 1.8}%` }}
              onInput={event => changeAngle(event.currentTarget.valueAsNumber)}
            />
            <div class={styles.ticks} aria-hidden="true"><span>0°</span><span>90°</span><span>180°</span></div>
          </div>
        </section>
        <StepPanel
          calculation={calculation()}
          playback={playback()}
          onSeek={index => setPlayback(seek(index))}
          onToggle={() => setPlayback(toggle)}
        />
      </div>
      <section class={styles.result} aria-label="内積の計算結果">
        <div>
          <strong>A · B</strong> = {lengthA} × {lengthB} × cos({angle()}°) ≈ <output for={angleId}>{calculation().dot.toFixed(2)}</output>
        </div>
        <p aria-live="polite">{explain(step(), calculation().dot)}</p>
      </section>
    </article>
  );
}
