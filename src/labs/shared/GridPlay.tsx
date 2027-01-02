import { createMemo, Show } from "solid-js";
import { interpolate, sameMatrix, transform, transforms, verticalScale, type Matrix } from "../../math/matrix";
import { magnitude, signedArea, type Vector } from "../../math/vectorPair";
import { createMotion, Playground, type ExploreProps } from "./Playground";
import { numberText } from "./numbers";
import styles from "./play.module.css";

const choices = [
  ["rotate", "90° 回す", "長さを保って回転", "格子も紙飛行機も、原点を中心に同じ角度だけ回ります。"],
  ["shear", "横にずらす", "正方形が平行四辺形に", "上の段ほど右にずれます。底辺と高さは同じなので面積も変わりません。"],
  ["enlarge", "2 倍にする", "面積は 4 倍", "縦と横がそれぞれ 2 倍。元の正方形が 4 枚入ります。"],
  ["shrink", "半分にする", "原点に近づく", "どの点も原点からの距離が半分になり、面積は 4 分の 1 になります。"],
  ["reflect", "上下を反転", "上下が逆さま", "横軸の上と下が入れ替わります。長さや面積はそのままです。"],
  ["collapse", "つぶす", "平面が 1 本の線に", "違う場所にあった点が重なります。変換後の点から元の位置を特定できるかな？"],
] as const;

const square = [{x:0,y:0}, {x:1,y:0}, {x:1,y:1}, {x:0,y:1}];
const plane = [{x:-1.3,y:0.35}, {x:1.85,y:0.65}, {x:-0.85,y:-0.95}, {x:-0.45,y:-0.15}];
const lines = Array.from({length: 25}, (_, i) => i - 12);

export default function GridPlay(props: ExploreProps & { area: boolean }) {
  const motion = createMotion();
  const target = () => props.input.matrix;
  const matrix = createMemo(() => interpolate(target(), motion.progress()));
  const det = createMemo(() => signedArea(matrix().x, matrix().y));
  const preset = createMemo(() => choices.find(([key]) => sameMatrix(target(), transforms[key])));
  const vertical = () => sameMatrix(target(), verticalScale(target().y.y)) && Math.abs(target().y.y) <= 2;
  const solved = () => motion.progress() === 1 && (props.area ? det() === -1 : preset()?.[0] === "shear");
  function select(m: Matrix, animate = true) {
    props.onChange({ matrix: m });
    if (animate) motion.play();
    else motion.finish();
  }
  const unit = createMemo(() => {
    const points = props.area ? square : [...plane, props.input.pair.a];
    const bound = Math.max(...points.flatMap(p => [magnitude(p), magnitude(transform(target(), p))]));
    if (props.area) return Math.min(85, 175 / Math.max(1, Math.abs(target().y.x) + Math.abs(target().y.y)), 275 / bound);
    return Math.min(75, 177 / bound);
  });
  const map = (p: Vector, m = matrix()) => {
    const v = transform(m, p);
    return `${v.x*unit()} ${-v.y*unit()}`;
  };
  const polygon = (points: Vector[], m = matrix()) => "M" + points.map(v => map(v, m)).join("L") + "Z";
  const grid = (m: Matrix) => lines.map(i =>
    `M${map({x:i,y:-12},m)}L${map({x:i,y:12},m)}M${map({x:-12,y:i},m)}L${map({x:12,y:i},m)}`
  ).join("");
  const observation = createMemo(() => {
    if (!props.area) return preset()?.slice(2) ?? ["格子と一緒に動く", "平面上のすべての点に同じ行列を掛けています。"];
    if (!det()) return ["面積が消えた！", "正方形が線分か点につぶれた瞬間、行列式はゼロになります。"];
    return [det() < 0 ? "向きが裏返った！" : "向きはそのまま",
      `面積は元の ${numberText(Math.abs(det()))} 倍。緑からオレンジへ${det() < 0 ? "時計回りなので、行列式は負" : "反時計回りなので、行列式は正"}です。`];
  });
  function arrow(v: Vector, color: string) {
    const end = () => transform(matrix(), v);
    const size = () => magnitude(end()) * unit();
    return <g transform={`rotate(${-Math.atan2(end().y,end().x)*180/Math.PI})`} fill={color}>
      <path d={`M0 0H${size()}`} stroke={color} stroke-width="4"/>
      <path d="M0 0L-15 -8L-12 0L-15 8Z" transform={`translate(${size()} 0) scale(${Math.min(1,size()/16)})`}/>
    </g>;
  }

  return (
    <Playground challenge={props.challenge} solved={solved()}
      title={props.area
        ? props.challenge ? "面積を変えずに、向きを裏返せる？" : "正方形をつぶし続けると、どうなる？"
        : props.challenge ? "底辺を固定して、正方形の上辺だけ右にずらせる？" : "紙飛行機と一緒に、空間を動かそう"}
      instruction={props.challenge && !props.area ? "白い点線は元の正方形。紫の四角形と比べてみよう。" : props.area ? "縦の倍率をプラスからマイナスへ。2 本の矢印の並び順を追ってみよう。" :
        "変換を選んで、格子・紙飛行機・緑の矢印が一緒に変わる様子を見てみよう。"}
      headline={observation()[0]} detail={observation()[1]}
      hint={props.area ? "縦の倍率をゼロより小さくして、最初の正方形と同じ高さにしよう。" :
        "高さに応じて左右にずれる変換を探そう。これを「せん断」と呼びます。"}
      reset={() => select(transforms.identity, false)}
      legend={props.area || props.challenge ? <><span class={styles.a}>横の辺</span><span class={styles.b}>縦の辺</span><span class={styles.c}>変換後の面</span></> :
        <><span class={styles.a}>変換後の A</span><span class={styles.b}>紙飛行機</span><span class={styles.c}>正方形の変化</span></>}
      figure={<svg viewBox="0 0 600 400" role="img" aria-label={`格子の変換。${observation()[0]}`}>
        <g transform="translate(300 200)" stroke-linejoin="round">
          <path d={grid(transforms.identity)} stroke="#3c506a" stroke-dasharray="4 6" />
          <path d={grid(matrix())} stroke="#6b97c6" opacity=".7" stroke-width="1.5"/>
          <path d={polygon(square,transforms.identity)} fill="#fff" fill-opacity=".06" stroke="#ecf3ff" stroke-dasharray="6 5" stroke-width="2"/>
          <path d={polygon(square)} fill="#c4afff" fill-opacity=".42" stroke="#cfbfff" stroke-width="3"/>
          <Show when={props.area || props.challenge} fallback={<>
            <path d={polygon(plane,transforms.identity)} stroke="#ffbc75" fill="none" stroke-dasharray="6 6" stroke-width="2" opacity=".65"/>
            <path d={polygon(plane)} fill="#ffc075" stroke="#ffdb9d" stroke-width="2"/>
            <path d={polygon(plane.slice(1))} fill="#c07139"/>
            <path d={`M0 0L${map(props.input.pair.a,transforms.identity)}`} stroke="#63ecd1" stroke-dasharray="6 6" stroke-width="3"/>
            {arrow(props.input.pair.a, "#63ecd1")}
          </>}>
            {arrow(square[1], "#63ecd1")}
            {arrow(square[3], "#ffbc75")}
          </Show>
          <circle r="5" fill="#fff" />
        </g>
      </svg>}>
      <Show when={props.area} fallback={
        <div class={styles.choices}>
          {choices.map(([key,label]) =>
            <button type="button" aria-pressed={preset()?.[0] === key ? "true" : "false"}
              onClick={() => select(transforms[key])}>{label}</button>
          )}
        </div>
      }>
        <label class={styles.b}>縦の倍率　{vertical() ? target().y.y : "元の正方形から調整"}
          <input type="range" aria-label="縦の倍率" min="-2" max="2" step=".1" value={vertical() ? target().y.y : 1}
            onInput={e => select(verticalScale(e.currentTarget.valueAsNumber), false)} />
        </label>
        <div class={styles.choices}>
          <button type="button" onClick={() => select(verticalScale(0))}>線にする</button>
          <button type="button" onClick={() => select(transforms.shear)}>横にずらす</button>
        </div>
      </Show>
      <button type="button" class={styles.primary} disabled={sameMatrix(target(), transforms.identity)} onClick={() => motion.play()}>元の形から再生</button>
    </Playground>
  );
}
