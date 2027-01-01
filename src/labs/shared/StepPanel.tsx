import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Playback } from "./playback";
import styles from "./lab.module.css";

type Props<T extends string> = {
  steps: readonly T[];
  titles: Record<T, string>;
  formula: (step: T, reached: boolean) => JSX.Element;
  playback: Playback;
  onSeek: (index: number) => void;
  onToggle: () => void;
};

export function StepPanel<T extends string>(props: Props<T>) {
  const current = () => props.playback.index;
  const finished = () => current() === props.steps.length - 1;

  return (
    <section class={styles.steps} aria-label="計算ステップ">
      <div class={styles.stepHeader}>
        <h2>計算ステップ</h2>
        <span aria-live="polite">{current() + 1} / {props.steps.length}</span>
      </div>
      <ol>
        <For each={props.steps}>{(step, index) =>
          <li>
            <button
              type="button"
              aria-current={index() === current() ? "step" : undefined}
              onClick={() => props.onSeek(index())}
            >
              <span class={styles.number}>{index() + 1}</span>
              <span>
                <strong>{props.titles[step]}</strong>
                <span class={styles.formula}>
                  {props.formula(step, index() <= current())}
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
