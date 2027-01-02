import { createMemo, createSignal, For } from "solid-js";
import { signedArea } from "../../math/vectorPair";
import { initialPair } from "../shared/createLab";
import { coordinates } from "../shared/numbers";
import { Playground, type ExploreProps } from "../shared/Playground";
import { colors, VectorPlane } from "../shared/VectorPlane";
import styles from "../shared/play.module.css";
import { combine, reachable } from "./calculation";

export default function ReachPlay(props: ExploreProps) {
  const pair = () => props.input.pair;
  const factors = () => props.input.factors;
  const result = createMemo(() => combine(pair(), factors().s, factors().t));
  const field = createMemo(() => reachable(pair()));
  const flat = () => !signedArea(pair().a, pair().b);
  const [previous, setPrevious] = createSignal(initialPair);
  // 別の教材から引き継いだ矢印でも、旗に届く組み合わせを用意する。
  const target = createMemo(() => combine(flat() ? previous() : pair(), 2, -1).sum);
  const solved = () => result().sum.x === target().x && result().sum.y === target().y;
  function reset() {
    setPrevious(initialPair);
    props.onChange({ pair: initialPair, factors: { s: 1, t: 1 } });
  }
  function toggleParallel() {
    if (flat()) return props.onChange({ pair: previous() });
    setPrevious(pair());
    props.onChange({ pair: { a: pair().a, b: pair().a } });
  }

  return (
    <Playground challenge={props.challenge} solved={solved()} reset={reset}
      title={props.challenge ? "紫の点を、旗まで運べる？" : "2 本の矢印で、どこまで行ける？"}
      instruction="スライダーで矢印を伸ばしたり、逆向きにしたりしよう。薄い点はこの操作で届く場所です。"
      headline={solved() ? "旗に届いた！" : flat() ? "行ける方向が減った！" : "2 方向に動ける"}
      detail={flat() ? "2 本が同じ直線上にあると、どんな倍率を選んでもその直線から出られません。" :
        "緑の矢印の先から、オレンジの矢印の分だけ進みます。2 本を平行にすると、点はどうなるかな？"}
      hint="2 方向に動ける状態で緑を 2 倍に。オレンジを反対向きにしてみよう。"
      legend={<><span class={styles.a}>最初の移動</span><span class={styles.b}>次の移動</span><span class={styles.c}>到着点</span></>}
      figure={<VectorPlane label={`到着点 ${coordinates(result().sum)}、旗は ${coordinates(target())}。${flat() ? "直線上" : "平面上"}`}
        arrows={[
          { to: result().first, label: "sA", color: colors.a },
          { from: result().first, to: result().sum, label: "tB", color: colors.b },
        ]} bounds={[...field().bounds, target()]}
        background={plane => <For each={field().points}>{point =>
          <circle cx={plane.x(point.x)} cy={plane.y(point.y)} r="2.6" fill="#b8a2ff" opacity=".53"/>
        }</For>}
        guide={plane => <>
          <g transform={`translate(${plane.x(target().x)} ${plane.y(target().y)})`}>
            <circle r="10" stroke="#ffda84" fill="none" stroke-width="2"/>
            <path d="M0 -10V-36l18 6l-18 7" fill="#ffda84" stroke="#ffda84" stroke-width="2"/>
          </g>
          <circle cx={plane.x(result().sum.x)} cy={plane.y(result().sum.y)} r="6" fill="#c4afff" stroke="#31205b" stroke-width="2"/>
        </>}/>}
    >
      {(["s", "t"] as const).map(key =>
        <label class={key === "s" ? styles.a : styles.b}>
          {key === "s" ? "A" : "B"} を {factors()[key]} 倍
          <input aria-label={`係数 ${key}`} type="range" min="-3" max="3" step="0.5" value={factors()[key]}
            onInput={e => props.onChange({ factors: { ...factors(), [key]: e.currentTarget.valueAsNumber } })}/>
        </label>
      )}
      <button type="button" class={styles.primary} onClick={toggleParallel}>{flat() ? "2 方向に戻す" : "2 本を平行にする"}</button>
    </Playground>
  );
}
