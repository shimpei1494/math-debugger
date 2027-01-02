import { Show, createSignal, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { LabProps } from "./createLab";
import css from "./play.module.css";

export type ExploreProps = LabProps & { challenge: boolean };

type Props = {
  title: string;
  instruction: string;
  figure: JSX.Element;
  legend: JSX.Element;
  headline: string;
  detail: string;
  challenge: boolean;
  solved: boolean;
  hint: string;
  reset: () => void;
  children: JSX.Element;
};

export function Playground(props: Props) {
  return (
    <article class={css.play}>
      <h1>{props.title}</h1>
      <p class={css.intro}>{props.instruction}</p>
      <div class={css.layout}>
        <section class={css.figure} aria-label="実験">
          <div class={css.stage}>{props.figure}</div>
          <div class={css.legend}>{props.legend}</div>
        </section>
        <aside class={css.panel}>
          <div class={css.feedback} aria-live="polite">
            <div class={css.tag} data-solved={props.challenge && props.solved ? "yes" : undefined}>
              {props.challenge ? (props.solved ? "✓ クリア" : "チャレンジ") : "いまの様子"}
            </div>
            <h2>{props.headline}</h2>
            <p>{props.detail}</p>
          </div>
          <div class={css.controls}>{props.children}</div>
          <Show when={props.challenge && !props.solved}>
            <details><summary>ヒントを見る</summary><p>{props.hint}</p></details>
          </Show>
          <button type="button" class={css.reset} onClick={() => props.reset()}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3v5h5M3 8a7 7 0 1 1 1 6" /></svg>
            やり直す
          </button>
        </aside>
      </div>
    </article>
  );
}

// One animation per experiment. Changing inputs or leaving the lesson cancels it.
export function createMotion() {
  const [progress, setProgress] = createSignal(1);
  let frame = 0;
  function finish() {
    cancelAnimationFrame(frame);
    setProgress(1);
  }
  onSettled(() => () => cancelAnimationFrame(frame));
  function play(duration = 1100) {
    cancelAnimationFrame(frame);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setProgress(0);
    const start = performance.now();
    function update(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      setProgress((1 - Math.cos(Math.PI * t)) / 2);
      if (t < 1) frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
  }
  return { progress, play, finish };
}
