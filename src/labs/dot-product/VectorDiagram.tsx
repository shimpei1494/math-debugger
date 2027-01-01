import { createUniqueId, Match, Show, Switch } from "solid-js";
import { lengthA, lengthB } from "../../math/vectorPair";
import { angleFromDirection, type DotProduct } from "./calculation";
import type { Step } from "./steps";
import styles from "./dot-product.module.css";

const scale = 60;
const radius = lengthB * scale;
const tipA = lengthA * scale;
const maxDot = lengthA * lengthB;

type Props = {
  angle: number;
  calculation: DotProduct;
  step: Step;
  onAngleChange: (angle: number) => void;
};

function Readout(props: Pick<Props, "calculation" | "step">) {
  const value = () => props.calculation;
  const position = () => 60 * value().dot / maxDot;

  return (
    <g transform={`translate(${value().b.x < 0 ? 58 : -188} -158)`} font-size="13">
      <Switch>
        <Match when={props.step === "components"}>
          <text class={styles.horizontal}>Bₓ ≈ {value().b.x.toFixed(2)}</text>
          <text y="21" class={styles.vertical}>Bᵧ ≈ {value().b.y.toFixed(2)}</text>
        </Match>
        <Match when={props.step === "products"}>
          <text class={styles.horizontal}>Aₓ × Bₓ ≈ {value().products.x.toFixed(2)}</text>
          <text y="21" class={styles.vertical}>Aᵧ × Bᵧ = {value().products.y}</text>
        </Match>
        <Match when={props.step === "sum"}>
          <text class={styles.total}>A · B ≈ {value().dot.toFixed(2)}</text>
          <g transform="translate(62 16)">
            <path d="M-60 0H60M0 -4V4" stroke="#91a4bb" stroke-width="1.5" />
            <path class={styles.trace} d={`M0 0H${position()}`} pathLength="1" stroke="#63ecd1" stroke-width="4" />
            <circle cx={position()} r="4" fill="#63ecd1" />
            <g font-size="10" fill="#b8c9df" text-anchor="middle">
              <text x="-60" y="16">−{maxDot}</text><text y="16">0</text><text x="60" y="16">{maxDot}</text>
            </g>
          </g>
        </Match>
        <Match when={props.step === "projection"}>
          <text class={styles.horizontal}>Bₓ ≈ {value().projection.toFixed(2)}</text>
          <text y="21" fill="#c4d2e6">{value().projection === 0 ? "直交" : value().projection > 0 ? "A と同じ向き" : "A と逆向き"}</text>
        </Match>
      </Switch>
    </g>
  );
}

export function VectorDiagram(props: Props) {
  const id = createUniqueId();
  const x = () => scale * props.calculation.b.x;
  const y = () => -scale * props.calculation.b.y;
  const projecting = () => props.step === "projection";

  function drag(handle: SVGCircleElement, event: PointerEvent) {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    // SVG の拡縮と原点移動を逆変換してから数学座標に戻す。
    const matrix = handle.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const angle = angleFromDirection(point.x, -point.y);
    if (angle !== undefined && angle !== props.angle) props.onAngleChange(angle);
  }

  return (
    <svg class={styles.diagram} viewBox="0 0 440 244" role="img"
      aria-label={`ベクトル A と B の角度 ${props.angle}°、B の水平成分 ${props.calculation.b.x.toFixed(2)}、垂直成分 ${props.calculation.b.y.toFixed(2)}`}>
      <defs>
        <pattern id={`${id}-grid`} width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M0 30V0H30" fill="none" stroke="#2a3b53" />
        </pattern>
        <marker id={`${id}-tip`} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
          <path d="M0 0L5 2.5L0 5Z" fill="#ffbc75" />
        </marker>
      </defs>
      <g transform="translate(206 182)">
        <rect x="-206" y="-182" width="440" height="244" fill={`url(#${id}-grid)`} />
        <path d="M-206 0H234M0 -182V62" stroke="#677c99" />
        <g fill="#93a6c0" font-size="10" text-anchor="middle">
          {[-3, -2, -1, 0, 1, 2, 3].map(n => <text x={n * scale || -10} y="17">{n}</text>)}
          <text x="-12" y="-56">1</text><text x="-12" y="-116">2</text>
          <text x="220" y="-8">x</text><text x="12" y="-168">y</text>
        </g>
        <path d={`M${-radius} 0A${radius} ${radius} 0 0 1 ${radius} 0`}
          fill="none" stroke="#6984a5" stroke-dasharray="3 5" />
        <Readout step={props.step} calculation={props.calculation} />
        <path d={`M0 0L${x()} ${y()}V0Z`} fill="#ffbc75" fill-opacity=".08" />
        <path d={`M${x()} ${y()}V0`} stroke="#ffbc75" stroke-dasharray="4 3" fill="none" />
        <Show when={props.step === "components"}>
          <path d={`M${x()} ${y()}H0`} stroke="#bea8ff" stroke-dasharray="4 3" />
          <path d={`M0 0V${y()}`} class={styles.rise} pathLength="1" stroke="#bea8ff" stroke-width="3" />
        </Show>
        <path d={props.angle === 90 ? "M16 0V-16H0" : `M0 0H32A32 32 0 0 0 ${32 * x() / radius} ${32 * y() / radius}Z`}
          stroke="#ffbc75" fill="#ffbc75" fill-opacity=".14" />
        <path d={`M0 0H${tipA}m-11 -6l11 6l-11 6`} stroke="#63ecd1" fill="none" stroke-width="3" />
        <Show when={props.step === "products"}>
          <path d={`M0 0H${tipA}`} class={styles.trace} pathLength="1" stroke="#63ecd1" stroke-width="6" />
          <circle r="6" fill="none" stroke="#bea8ff" stroke-width="2" class={styles.vertical} />
        </Show>
        <line x1="0" y1="0" x2={x()} y2={y()} stroke="#ffbc75" stroke-width="3" marker-end={`url(#${id}-tip)`} />
        <circle r="3.5" fill="#eef5ff" />
        <text x={tipA - 10} y="-15" fill="#63ecd1" font-weight="bold">A</text>
        <text x={x()} y={y() - 17} fill="#ffbc75" font-weight="bold" text-anchor="middle">B</text>
        <Show when={projecting()}>
          <circle class={styles.foot} cx={x()} r="5" fill="#ffbc75" stroke="#0b1321"
            style={{ "--from-y": `${y()}px` }} />
        </Show>
        <g fill="#ffbc75">
          <path d={`M0 29V37M${x()} 29V37`} stroke="#ffbc75" stroke-width="1.5" />
          <path d={`M0 33H${x()}`} pathLength="1" stroke="#ffbc75" stroke-width={projecting() ? 4 : 2}
            class={projecting() ? styles.project : styles.trace} />
          <text x={x() / 2} y="51" font-size="12" text-anchor="middle">Bₓ ≈ {props.calculation.b.x.toFixed(2)}</text>
        </g>
        <circle class={styles.handle} cx={x()} cy={y()} r="11" />
        <circle class={styles.hitArea} cx={x()} cy={y()} r="24"
          onPointerDown={event => {
            if (event.button === 0 && event.isPrimary) event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => drag(event.currentTarget, event)}
        />
      </g>
    </svg>
  );
}
