import { For } from "solid-js";
import { lengthA, type DotProduct } from "./calculation";
import { lastStep, steps, type Playback, type Step } from "./playback";
import styles from "./dot-product.module.css";

const titles = {
  components: "ベクトルの成分を読む",
  products: "同じ軸の成分を掛ける",
  sum: "積を足し合わせる",
  projection: "A 方向の射影で確かめる",
};

const expressions = {
  components: "A = (Aₓ, Aᵧ)　B = (Bₓ, Bᵧ)",
  products: "Aₓ × Bₓ　 Aᵧ × Bᵧ",
  sum: "A · B = AₓBₓ + AᵧBᵧ",
  projection: "(A · B) ÷ |A| = Bₓ",
};

function formula(step: Step, { b, products, dot, projection }: DotProduct) {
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

type Props = {
  calculation: DotProduct;
  playback: Playback;
  onSeek: (index: number) => void;
  onToggle: () => void;
};

export function StepPanel(props: Props) {
  const current = () => props.playback.index;
  const finished = () => current() === lastStep;

  return (
    <section class={styles.steps} aria-label="計算ステップ">
      <div class={styles.stepHeader}>
        <h2>計算ステップ</h2>
        <span aria-live="polite">{current() + 1} / {steps.length}</span>
      </div>
      <ol>
        <For each={steps}>{(step, index) =>
          <li>
            <button
              type="button"
              aria-current={index() === current() ? "step" : undefined}
              onClick={() => props.onSeek(index())}
            >
              <span class={styles.number}>{index() + 1}</span>
              <span>
                <strong>{titles[step]}</strong>
                <span class={styles.formula}>
                  {index() <= current() ? formula(step, props.calculation) : expressions[step]}
                </span>
              </span>
            </button>
          </li>
        }</For>
      </ol>
      <div class={styles.transport}>
        <button type="button" disabled={current() === 0} onClick={() => props.onSeek(current() - 1)}>
          <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M5 4V16M15 4L8 10L15 16Z" /></svg>
          戻る
        </button>
        <button type="button" class={styles.play} onClick={() => props.onToggle()}>
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d={props.playback.playing ? "M5 4H8V16H5ZM12 4H15V16H12Z" : "M5 3L16 10L5 17Z"} />
          </svg>
          {props.playback.playing ? "一時停止" : finished() ? "もう一度" : "再生"}
        </button>
        <button type="button" disabled={finished()} onClick={() => props.onSeek(current() + 1)}>
          進む
          <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M15 4V16M5 4L12 10L5 16Z" /></svg>
        </button>
      </div>
    </section>
  );
}
