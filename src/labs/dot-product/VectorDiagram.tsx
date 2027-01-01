import { createUniqueId } from "solid-js";
import { lengthA, lengthB, type DotProduct } from "./calculation";
import type { Step } from "./playback";
import styles from "./dot-product.module.css";

const scale = 60;
const radius = lengthB * scale;
const tipA = lengthA * scale;

type Props = { angle: number; calculation: DotProduct; step: Step };

export function VectorDiagram(props: Props) {
  const id = createUniqueId();
  const x = () => scale * props.calculation.b.x;
  const y = () => -scale * props.calculation.b.y;
  const projecting = () => props.step === "projection";

  return (
    <svg class={styles.diagram} viewBox="0 0 440 244" role="img" aria-label="ベクトル A と B と、水平軸への B の射影">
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
        <path d={`M0 0L${x()} ${y()}V0Z`} fill="#ffbc75" fill-opacity=".08" />
        <path d={`M${x()} ${y()}V0`} stroke="#ffbc75" stroke-dasharray="4 3" fill="none" />
        <g opacity={props.step === "components" ? 1 : 0}>
          <path d={`M${x()} ${y()}H0`} stroke="#ffbc75" stroke-dasharray="4 3" />
          <text x="-186" y="-154" fill="#ffbc75" font-size="12">Bᵧ ≈ {props.calculation.b.y.toFixed(2)}</text>
        </g>
        <path d={props.angle === 90 ? "M16 0V-16H0" : `M0 0H32A32 32 0 0 0 ${32 * x() / radius} ${32 * y() / radius}Z`}
          stroke="#ffbc75" fill="#ffbc75" fill-opacity=".14" />
        <path d={`M0 0H${tipA}m-11 -6l11 6l-11 6`} stroke="#63ecd1" fill="none"
          stroke-width={props.step === "products" ? 5 : 3} />
        <line x1="0" y1="0" x2={x()} y2={y()} stroke="#ffbc75" stroke-width="3" marker-end={`url(#${id}-tip)`} />
        <circle r="3.5" fill="#eef5ff" />
        <text x={tipA - 10} y="-15" fill="#63ecd1" font-weight="bold">A</text>
        <text x={x()} y={y() - 14} fill="#ffbc75" font-weight="bold" text-anchor="middle">B</text>
        <g fill="#ffbc75" opacity={projecting() ? 1 : 0.8}>
          <path d={`M0 29V37M0 33H${x()}m0 -4v8`} stroke="#ffbc75" stroke-width={projecting() ? 3 : 1.5} />
          <text x={x() / 2} y="51" font-size="12" text-anchor="middle">Bₓ ≈ {props.calculation.b.x.toFixed(2)}</text>
        </g>
      </g>
    </svg>
  );
}
