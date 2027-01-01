import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Vector } from "../../math/vectorPair";
import styles from "./lab.module.css";
import { numberText } from "./numbers";

export const colors = { a: "#63ecd1", b: "#ffbc75", result: "#c4afff" };
const zero = { x: 0, y: 0 };

export type Arrow = {
  from?: Vector;
  to: Vector;
  label: string;
  color: string;
  faint?: boolean;
  dashed?: boolean;
};

function frame(arrows: Arrow[], bounds: Vector[] = []) {
  const points = [zero, ...bounds, ...arrows.flatMap(item => [item.from ?? zero, item.to])];
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const bottom = Math.min(...ys), top = Math.max(...ys);
  const scale = right === left && top === bottom ? 64 : Math.min(370 / (right - left), 190 / (top - bottom), 5000);
  const unit = 10 ** Math.floor(Math.log10(38 / scale));
  const tick = unit * [1, 2, 5, 10].find(n => n * unit * scale >= 38)!;
  const x = (value: number) => 240 + scale * (value - (right + left) / 2);
  const y = (value: number) => 135 - scale * (value - (bottom + top) / 2);
  const ticks = (size: number, origin: number, sign: number) => {
    const values: number[] = [];
    for (let n = Math.ceil(-origin / (scale * tick)); origin + n * scale * tick < size; n++) {
      if (n !== 0) values.push(sign * n * tick);
    }
    return values;
  };
  const labels: Vector[] = [];
  const lines = arrows.map(item => {
    const { from = zero, to } = item;
    const dx = x(to.x) - x(from.x), dy = y(to.y) - y(from.y);
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const transform = `translate(${x(from.x)} ${y(from.y)}) rotate(${angle * 180 / Math.PI})`;

    // 平行移動した矢印と合成ベクトルは終点が共通。ラベルを線の脇に置く。
    const positions = [0, Math.PI / 2, -Math.PI / 2, Math.PI].map(offset => ({
      x: x(to.x) + 20 * Math.cos(angle + offset),
      y: y(to.y) + 20 * Math.sin(angle + offset),
    }));
    if (item.from && length > 45) {
      positions.unshift({
        x: x(from.x) + dx / 2 - 17 * Math.sin(angle),
        y: y(from.y) + dy / 2 + 17 * Math.cos(angle),
      });
    }
    const label = positions.find(p => labels.every(q =>
      Math.abs(p.x - q.x) > 25 || Math.abs(p.y - q.y) > 19
    )) ?? positions[0];
    if (item.label && length > 0.001) labels.push(label);
    return { ...item, transform, length, labelX: label.x, labelY: label.y + 5 };
  });
  return { lines, x, y, xs: ticks(480, x(0), 1), ys: ticks(270, y(0), -1) };
}

export type Plane = { x: (value: number) => number; y: (value: number) => number };

type Props = {
  label: string;
  arrows: Arrow[];
  bounds?: Vector[];
  background?: (plane: Plane) => JSX.Element;
  guide?: (plane: Plane) => JSX.Element;
};

export function VectorPlane(props: Props) {
  const grid = createMemo(() => frame(props.arrows, props.bounds));
  const ox = () => grid().x(0), oy = () => grid().y(0);

  return (
    <svg viewBox="0 0 480 270" class={styles.diagram} role="img" aria-label={props.label}>
      <g font-size="11" fill="#92a7c3">
        <For each={grid().xs}>{n =>
          <g transform={`translate(${grid().x(n)} 0)`}>
            <path d="M0 0V270" stroke="#293b54" />
            <Show when={grid().x(n) > 18 && grid().x(n) < 462}>
              <text y={oy() + 16} text-anchor="middle">{numberText(n)}</text>
            </Show>
          </g>
        }</For>
        <For each={grid().ys}>{n =>
          <g transform={`translate(0 ${grid().y(n)})`}>
            <path d="M0 0H480" stroke="#293b54" />
            <Show when={grid().y(n) > 8 && grid().y(n) < 262}>
              <text x={ox() - 8} y="4" text-anchor="end">{numberText(n)}</text>
            </Show>
          </g>
        }</For>
        <path d={`M0 ${oy()}H480M${ox()} 0V270`} stroke="#687e9b" />
        <text x={ox() - 10} y={oy() + 15}>0</text>
      </g>
      {props.background?.(grid())}
      <For each={grid().lines} keyed={false}>{line =>
        <Show when={line().length > 0.001}>
          <g fill={line().color} opacity={line().faint ? 0.36 : 1}>
            <g transform={line().transform}>
              <path d={`M0 0H${Math.max(0, line().length - (line().label ? 8 : 0))}`}
                stroke={line().color} stroke-width={line().dashed ? 2 : 4}
                stroke-dasharray={line().dashed ? "5 4" : "none"} />
              <Show when={line().label}>
                <path transform={`translate(${line().length} 0) scale(${Math.min(1, line().length / 12)})`}
                  d="M0 0L-13 -6L-10 0L-13 6Z" />
              </Show>
            </g>
            <text x={line().labelX} y={line().labelY} text-anchor="middle" font-weight="700"
              stroke="#131f32" stroke-width="4" paint-order="stroke">{line().label}</text>
          </g>
        </Show>
      }</For>
      <circle cx={ox()} cy={oy()} r="4" fill="#eef5ff" />
      {props.guide?.(grid())}
    </svg>
  );
}
