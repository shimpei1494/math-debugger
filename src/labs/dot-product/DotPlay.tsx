import { createMemo, createSignal, createUniqueId, Show } from "solid-js";
import { anglePair, dotComponents, magnitude, type Vector } from "../../math/vectorPair";
import { Playground, createMotion, type ExploreProps } from "../shared/Playground";
import { initialAngle } from "../shared/createLab";
import { editable, sameShadow, snap } from "./shadow";
import { Light } from "./Light";
import styles from "../shared/play.module.css";
import css from "./shadow.module.css";

export default function DotPlay(props: ExploreProps) {
  const id = createUniqueId();
  const source = createMemo(() => props.input.mode === "angle" ? anglePair(props.input.angle) : props.input.pair);
  const [past, setPast] = createSignal<Vector | null>(null);
  const motion = createMotion();
  const a = () => source().a;
  const b = createMemo(() => {
    const from = past(), to = source().b;
    // 成分欄に収まらない精度の角度では、元の点まで往復して入力を保つ。
    const t = props.input.mode === "angle" ? Math.cos(Math.PI * motion.progress()) ** 2 : motion.progress();
    return !from || t === 1 ? to : { x: from.x + (to.x - from.x)*t, y: from.y + (to.y - from.y)*t };
  });
  const pair = () => ({ a: a(), b: b() });
  const value = createMemo(() => dotComponents(pair()));
  const orthogonal = () => !!value().foot && !!magnitude(b()) && !value().dot;
  const tilt = () => Math.atan2(a().y, a().x);
  const unit = createMemo(() => {
    const points = [a(), source().b, past() ?? source().b, value().foot ?? a()];
    return Math.min(75, ...points.map(v => Math.min(254 / Math.abs(v.x), 160 / Math.abs(v.y))));
  });
  const next = createMemo(() => sameShadow(source(), 254 / unit(), 160 / unit()));
  const x = (v: Vector) => unit() * v.x, y = (v: Vector) => -unit() * v.y;
  const end = () => unit() * magnitude(a());
  const p = () => (value().projection ?? 0) * unit();
  const q = () => y(b()) * Math.cos(tilt()) + x(b()) * Math.sin(tilt());

  function stop() {
    motion.finish();
    setPast(null);
  }
  function reset() {
    stop();
    props.onChange({ mode: "angle", angle: initialAngle });
  }
  function move(v: Vector) {
    const clamp = (n: number, bound: number) => Math.min(bound, Math.max(-bound, n));
    const point = { x: clamp(v.x, 253/unit()), y: clamp(v.y, 159/unit()) };
    const target = snap(a(), point, 7/unit());
    stop();
    props.onChange({ mode: "components", pair: { a: a(), b: target } });
  }
  function drag(svg: SVGSVGElement, event: PointerEvent) {
    if (!svg.hasPointerCapture(event.pointerId)) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const pos = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    move({x:(pos.x-300)/unit(), y:(200-pos.y)/unit()});
  }
  function slide() {
    const target = next();
    if (!target) return;
    if (target.x !== editable(target).x) {
      setPast(target);
      motion.play(2300);
    } else {
      setPast(source().b);
      props.onChange({ mode: "components", pair: { a: a(), b: target } });
      motion.play(1650);
    }
  }
  function turn() {
    const v = editable(b());
    stop();
    props.onChange({ mode:"components", pair:{ a:a().y ? {x:3,y:0} : {x:2.4,y:1.8}, b:v } });
  }

  function describe() {
    if (!magnitude(a())) return ["A の向きが未定", "A がゼロなので内積はゼロです。「やり直す」で基準を戻せます。"];
    if (!magnitude(b())) return ["B が原点にある", "長さがゼロなら内積もゼロ。B を原点から離してみよう。"];
    if (orthogonal()) return ["影が消えた！", "A と B が直角になると、影の先端が原点に重なり、内積はゼロになります。"];
    if (past()) return ["動いても、影は同じ", "B の先端を A に垂直な線に沿って動かすと、影の位置も内積も変わりません。"];
    if (value().dot > 0) return ["影は A と同じ向き", "内積は正。点線の先にある影が長いほど、同じ A との内積は大きくなります。"];
    return ["影は A と逆向き", "内積は負。B の先端が反対側に回り込み、影が原点を越えました。"];
  }
  const text = createMemo(describe);
  return (
    <Playground challenge={props.challenge} solved={orthogonal()}
      title={props.challenge ? "B を残して、影だけ消せる？" : "矢印が動いても、影は同じ？"}
      instruction="オレンジの B をドラッグして、A の上に落ちる紫の影を追ってみよう。"
      headline={text()[0]} detail={text()[1]} reset={reset}
      hint="A が水平なら、B を真上か真下に向けてみよう。A を傾けても同じことができるかな？"
      legend={<><span class={styles.a}>基準 A</span><span class={styles.b}>動かす B</span><span class={styles.c}>B の影</span></>}
      figure={
        <svg viewBox="0 0 600 400" class={css.diagram} role="img" tabindex="0"
          aria-label={`内積の実験。矢印キーで B を移動。${text()[0]}`}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag(e.currentTarget,e);
          }}
          onPointerMove={e => drag(e.currentTarget,e)}
          onKeyDown={e => {
            const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            const dy = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
            if (!dx && !dy) return;
            e.preventDefault();
            move({ x:b().x+dx*0.2, y:b().y+dy*0.2 });
          }}>
          <defs>
            <pattern id={id} width="25" height="25" patternUnits="userSpaceOnUse">
              <circle r="1.3" cx="12.5" cy="12.5" fill="#577596" opacity=".53"/>
            </pattern>
          </defs>
          <rect width="600" height="400" fill={`url(#${id})`} />
          <g transform="translate(300 200)">
            <Show when={magnitude(a()) > 0}>
              <g transform={`rotate(${-tilt()*180/Math.PI})`}>
                <path d="M-500 0H500" stroke="#64ecd1" opacity=".36" stroke-width="2"/>
                <path d={`M0 0H${end()}m-14 -7l14 7l-14 7`} stroke="#63ecd1" fill="none" stroke-width="4"/>
                <Show when={past()}><path d={`M${p()} -500V500`} stroke="#c4afff" stroke-dasharray="4 6" opacity=".7" stroke-width="2"/></Show>
                <path d={`M${p()} 0V${q()}`} stroke="#ffbc75" stroke-dasharray="5 5" stroke-width="2"/>
                <Show when={Math.abs(q())>18}>
                  <path d={`M${p()} ${Math.sign(q())*12}h${p()>0?-12:12}V0`} fill="none" stroke="#bdcfe4" stroke-width="1.6"/>
                </Show>
                <path d={`M0 0H${p()}`} stroke="#b8a2ff" stroke-width="12" stroke-linecap="round" opacity=".85"/>
                <circle cx={p()} r="7" fill="#17233b" stroke="#ded2ff" stroke-width="3"/>
                <Show when={Math.abs(p())>50}>
                  <text class={css.shadow} text-anchor="middle" fill="#d7c9ff"
                    transform={`translate(${p()/2} ${q()>0?-22:30}) rotate(${tilt()*180/Math.PI})`}>影</text>
                </Show>
              </g>
              <text x={x(a())+15} y={y(a())-12} fill="#63ecd1">A</text>
            </Show>
            <Show when={past()}>{old =>
              <g opacity=".65" stroke="#ffbc75" fill="none" stroke-width="2">
                <path d={`M0 0L${x(old())} ${y(old())}`} stroke-dasharray="6 6"/>
                <circle cx={x(old())} cy={y(old())} r="7"/>
              </g>
            }</Show>
            <path transform={`rotate(${Math.atan2(y(b()),x(b()))*180/Math.PI})`}
              d={`M0 0H${magnitude(b())*unit()}${magnitude(b())*unit()>20?"m-16 -8l16 8l-16 8":""}`}
              fill="none" stroke="#ffbc75" stroke-width="4"/>
            <circle r="4" fill="#f3f7ff"/>
            <g transform={`translate(${x(b())} ${y(b())})`} class={css.handle}>
              <circle r="24" fill="#ffbc75" fill-opacity=".15" stroke="#ffbc75" stroke-opacity=".55"/>
              <circle r="7" fill="#ffbc75"/>
              <text x={x(b())>210?-38:26} y={y(b())>0?23:-13} fill="#ffbc75">B</text>
            </g>
          </g>
        </svg>
      }>
      <Show when={!props.challenge}>
        <button type="button" class={styles.primary} disabled={!next()} onClick={slide}>同じ内積で動かす</button>
      </Show>
      <button type="button" onClick={turn}>{a().y ? "A を水平に戻す" : "A を傾ける"}</button>
      <Light pair={pair()}/>
      <p>A は緑の点での面の向き、B は光源の方向。光の強さは、長さを 1 にそろえた矢印の内積で決まります。</p>
    </Playground>
  );
}
