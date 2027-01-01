import { createUniqueId } from "solid-js";
import { lengthA, lengthB, type DotProduct } from "./calculation";

const scale = 60;
const radius = lengthB * scale;
const tipA = lengthA * scale;

export function VectorDiagram(props: { b: DotProduct["b"] }) {
  const id = createUniqueId();
  const x = () => scale * props.b.x;
  const y = () => -scale * props.b.y;

  return (
    <svg viewBox="0 0 400 232" role="img" aria-label="ベクトル A と B と、水平軸への B の射影">
      <defs>
        <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" fill="none" stroke="#34445a" />
        </pattern>
        <marker id={`${id}-tip`} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
          <path d="M0 0L5 2.5L0 5Z" fill="#ffbc75" />
        </marker>
      </defs>
      <rect width="400" height="232" fill={`url(#${id}-grid)`} />
      <g transform="translate(200 180)">
        <path d="M-200 0H200M0 -180V52" stroke="#7789a1" />
        <path d={`M${-radius} 0A${radius} ${radius} 0 0 1 ${radius} 0`}
          fill="none" stroke="#8192ae" stroke-dasharray="3 5" />
        <path d={`M0 0H${tipA}m-11 -6l11 6l-11 6`} stroke="#63ecd1" fill="none" stroke-width="3" />
        <path d={`M${x()} ${y()}V0H0`} fill="none" stroke="#ffbc75" stroke-dasharray="4 3" />
        <line x1="0" y1="0" x2={x()} y2={y()} stroke="#ffbc75" stroke-width="3" marker-end={`url(#${id}-tip)`} />
        <text x={tipA - 10} y="-16" fill="#63ecd1">A</text>
        <text x={x() - 5} y={y() - 12} fill="#ffbc75">B</text>
      </g>
    </svg>
  );
}
