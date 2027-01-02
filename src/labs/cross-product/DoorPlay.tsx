import { createMemo, createSignal, Show } from "solid-js";
import { anglePair } from "../../math/vectorPair";
import { Playground, createMotion, type ExploreProps } from "../shared/Playground";
import styles from "../shared/play.module.css";
import { door, push } from "./door";

export default function DoorPlay(props: ExploreProps) {
  const state = createMemo(() => door(props.input.mode === "angle" ? anglePair(props.input.angle) : props.input.pair));
  const [pushed, setPushed] = createSignal(false);
  const motion = createMotion();
  const radius = () => Math.min(3, Math.round(state().radius * 10) / 10);
  const [selectedAngle, setSelectedAngle] = createSignal<number>();
  const angle = () => selectedAngle() ?? Math.round(state().angle / 5) * 5;
  const position = () => 300 * Math.min(1, state().radius / 3);
  const swing = () => -Math.max(-1, Math.min(1, state().torque / 6)) * 33;
  const rotation = () => pushed() ? swing() * motion.progress() : 0;
  const solved = () => radius() === 3 && angle() === 90 && state().torque === 6 && pushed();
  const description = () => state().torque === 0 ? "ドアは回らない" :
    (state().torque > 0 ? "反時計回り" : "時計回り") + "に回る";
  function change(r: number, degrees: number) {
    setSelectedAngle(degrees);
    setPushed(false);
    motion.finish();
    props.onChange({ mode: "components", pair: push(r, degrees) });
  }

  return (
    <Playground challenge={props.challenge} solved={solved()} reset={() => change(1.5, 45)}
      title={props.challenge ? "反時計回りに、いちばん大きく開ける？" : "同じ力で、ドアをもっと開くには？"}
      instruction="上から見たドアです。押す場所と向きを変えて、紫の回転の幅を比べよう。"
      headline={solved() && props.challenge ? "端を直角に押せた！" : description()}
      detail={state().torque === 0 ? "軸を押したり、ドアに沿って押したりしても、回す力は生まれません。" :
        "回す力が外積 A × B。軸から遠いほど、ドアに垂直な力が強いほど、大きく回ります。"}
      hint="押す位置をいちばん右にして、オレンジの矢印を真上に向けてから押してみよう。"
      legend={<><span class={styles.a}>押す位置 A</span><span class={styles.b}>力 B</span><span class={styles.c}>回転の幅</span></>}
      figure={
        <svg viewBox="0 0 600 400" role="img" aria-label={`ドアの実験。押す方向 ${angle()}°。${description()}`}>
          <g transform="translate(136 200)">
            <path d="M-69 -200H-28V200H-69" fill="#243955" />
            <path d="M-28 -200V200" stroke="#486182" stroke-width="3" />
            <path d="M0 0H300" stroke="#58718c" stroke-width="24" stroke-opacity=".45" />
            <Show when={swing() !== 0}>
              <path d={`M0 0H300A300 300 0 0 ${swing()>0?1:0} ${300*Math.cos(swing()*Math.PI/180)} ${300*Math.sin(swing()*Math.PI/180)}Z`}
                fill="#c4afff" fill-opacity=".18" stroke="#c4afff" stroke-width="2" stroke-dasharray="7 6"/>
            </Show>
            <g transform={`rotate(${rotation()})`}>
              <rect x="-6" y="-13" width="314" height="26" rx="5" fill="#28645f" stroke="#63ecd1" stroke-width="2"/>
              <path d={`M0 0H${position()}`} stroke="#63ecd1" stroke-width="6"/>
            </g>
            <circle r="15" fill="#172437" stroke="#cfe5ff" stroke-width="5" />
            <text x="-10" y="50" fill="#d9e9ff" font-size="20">軸</text>
            <g transform={`translate(${position()} 0) rotate(${-angle()})`} opacity={pushed() ? .6 : 1}>
              <Show when={state().force > 0}>
                <path d="M0 0H106m-17 -10l17 10l-17 10" fill="none" stroke="#ffbc75" stroke-width="6" stroke-linejoin="round"/>
              </Show>
              <circle r="10" fill="#ffbc75" stroke="#2c2430" stroke-width="3" />
            </g>
          </g>
        </svg>
      }>
      <label class={styles.a}>押す位置　{radius() === 3 ? "端" : radius() === 0 ? "軸" : `軸から ${radius()}`}
        <input aria-label="押す位置" type="range" min="0" max="3" step=".1" value={radius()}
          onInput={e => change(e.currentTarget.valueAsNumber, angle())} />
      </label>
      <label class={styles.b}>力の向き　{angle()}°
        <input aria-label="力の向き" type="range" min="-180" max="180" step="5" value={angle()}
          onInput={e => change(radius(), e.currentTarget.valueAsNumber)} />
      </label>
      <button type="button" class={styles.primary} onClick={() => { setPushed(true); motion.play(); }}>押してみる</button>
      <p>スライダーでは力の大きさを約 2 にそろえます。開き方は回す力のイメージです。</p>
    </Playground>
  );
}
