import { createSignal } from "solid-js";
import { render } from "@solidjs/web";
import "./style.css";

function App() {
  const [angle, setAngle] = createSignal(60);
  const rad = () => angle() * Math.PI / 180;
  const x = () => 200 + 120 * Math.cos(rad());
  const y = () => 180 - 120 * Math.sin(rad());
  const dot = () => (6 * Math.cos(rad())).toFixed(2);

  return <main>
    <header>Math Debugger <small>01 / VECTOR LAB</small></header>
    <h1>内積が 0 になるのはいつ？</h1>
    <p>長さ 3 の <b>A</b> を固定して、長さ 2 の <em>B</em> を回してみよう。</p>
    <svg viewBox="0 0 400 232" role="img" aria-label="ベクトル A と B と、水平軸への B の射影">
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" fill="none" stroke="#34445a"/>
        </pattern>
        <marker id="tip" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
          <path d="M0 0L5 2.5L0 5Z" fill="#ffbc75"/>
        </marker>
      </defs>
      <rect width="400" height="232" fill="url(#grid)"/>
      <path d="M0 180H400M200 0V232" stroke="#7789a1"/>
      <path d="M80 180A120 120 0 0 1 320 180" fill="none" stroke="#8192ae" stroke-dasharray="3 5"/>
      <path d="M200 180H380M369 174L380 180L369 186" stroke="#63ecd1" fill="none" stroke-width="3"/>
      <path d={`M${x()} ${y()}V180H200`} fill="none" stroke="#ffbc75" stroke-dasharray="4 3"/>
      <line x1="200" y1="180" x2={x()} y2={y()} stroke="#ffbc75" stroke-width="3" marker-end="url(#tip)"/>
      <text x="370" y="164" fill="#63ecd1">A</text>
      <text x={x()-5} y={y()-12} fill="#ffbc75">B</text>
    </svg>
    <section>
      <label for="angle">角度 θ　{angle()}°</label>
      <input id="angle" type="range" min="0" max="180" value={angle()}
        onInput={event => setAngle(event.currentTarget.valueAsNumber)}/>
      <div>3 × 2 × cos({angle()}°) = <output>{dot()}</output></div>
      <p>{angle() === 90 ? "直交！ B の A 方向の成分が 0 になりました。" :
        angle() < 90 ? "B の水平成分は右向き。内積は正です。" : "B の水平成分は左向き。内積は負です。"}</p>
      <button onClick={() => setAngle(90)}>直交させる</button>
      <button onClick={() => setAngle(60)}>リセット</button>
    </section>
  </main>;
}

render(() => <App />, document.getElementById("root")!);
