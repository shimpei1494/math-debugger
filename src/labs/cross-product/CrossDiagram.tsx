import { createMemo, createUniqueId, Show } from "solid-js";
import type { CrossProduct, Step } from "./calculation";
import { projectScene, rotate, type View } from "./projection";
import css from "./cross-product.module.css";

export const initialView = { yaw: 33, elevation: 52 };

type Props = {
  result: CrossProduct;
  order: string;
  format: (n: number) => string;
  step: Step;
  view: View;
  onViewChange: (view: View) => void;
};

type Point = { x: number; y: number };

function Arrow(props: { start: Point; end: Point; color: string; label: string; emphasis: boolean }) {
  const dx = () => props.end.x - props.start.x;
  const dy = () => props.end.y - props.start.y;
  const length = () => Math.hypot(dx(), dy());
  const offset = () => 16 / Math.max(length(), 0.01);
  return (
    <Show when={length() > 0.001}>
      <g fill={props.color}>
        <g transform={`translate(${props.start.x} ${props.start.y}) rotate(${Math.atan2(dy(), dx()) * 180 / Math.PI})`}>
          <path d={`M0 0H${Math.max(0, length() - 8)}`} stroke={props.color}
            stroke-width={props.emphasis ? 5 : 3.5} stroke-linecap="round" />
          <path transform={`translate(${length()} 0) scale(${Math.min(1, length() / 12)})`} d="M0 0L-13 -6L-10 0L-13 6Z" />
        </g>
        <text x={props.end.x + dx() * offset()} y={props.end.y + dy() * offset() + 5}
          text-anchor="middle" class={css.label}>{props.label}</text>
      </g>
    </Show>
  );
}

export function CrossDiagram(props: Props) {
  const id = createUniqueId();
  const scene = createMemo(() => projectScene(props.result, props.view));
  const polygon = () => {
    const { origin, a, corner, b } = scene();
    return [origin, a, corner, b].map(p => `${p.x},${p.y}`).join(" ");
  };
  const heightLine = () => {
    const { b, foot } = scene();
    return foot ? `M${b.x} ${b.y}L${foot.x} ${foot.y}` : "";
  };
  let drag: { x: number; y: number; view: View } | undefined;

  return (
    <svg class={css.scene} viewBox="0 0 460 260" role="img" tabindex="0"
      aria-label={`${props.order} の z 成分 ${props.format(props.result.z)}、面積 ${props.format(props.result.area)}。ドラッグまたは矢印キーで回転`}
      onPointerDown={event => {
        if (event.isPrimary && event.button === 0) {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag = { x: event.clientX, y: event.clientY, view: props.view };
        }
      }}
      onPointerMove={event => {
        if (!drag || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        props.onViewChange(rotate(drag.view, (event.clientX - drag.x) * 0.6, (event.clientY - drag.y) * 0.4));
      }}
      onLostPointerCapture={() => { drag = undefined; }}
      onKeyDown={event => {
        const dx = event.key === "ArrowRight" ? 10 : event.key === "ArrowLeft" ? -10 : 0;
        const dy = event.key === "ArrowUp" ? 5 : event.key === "ArrowDown" ? -5 : 0;
        if (!dx && !dy) return;
        event.preventDefault();
        props.onViewChange(rotate(props.view, dx, dy));
      }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2=".8" y1="0" y2="1">
          <stop stop-color="#459eff" stop-opacity=".62" />
          <stop offset="1" stop-color="#2886ff" stop-opacity=".24" />
        </linearGradient>
      </defs>
      <path d={scene().grid} stroke="#2a3b53" fill="none" />
      <path d={scene().axes} stroke="#526982" fill="none" />
      <polygon points={polygon()} fill={`url(#${id})`} stroke="#87c5ff"
        stroke-dasharray="5 4" stroke-width={props.step === "area" ? 2.6 : 1.5} />
      <Show when={props.step === "area" || props.step === "determinant"}>
        <path d={heightLine()}
          fill="none" stroke="#f7df93" stroke-dasharray="3 3" stroke-width="2" />
      </Show>
      <Arrow start={scene().origin} end={scene().a} color="#63ecd1" label="A" emphasis={props.step === "plane"} />
      <Arrow start={scene().origin} end={scene().b} color="#ffbc75" label="B" emphasis={props.step === "plane"} />
      <Show when={props.result.z !== 0}>
        <Arrow start={scene().origin} end={scene().normal} color="#c4afff" label={props.order}
          emphasis={props.step === "direction"} />
      </Show>
      <circle cx={scene().origin.x} cy={scene().origin.y} r="4" fill="#e6f1ff" />
      <g transform="translate(44 214)" font-size="12" text-anchor="middle">
        {["x", "y", "z"].map((axis, i) => {
          const unit = () => scene().basis[i];
          const color = ["#63ecd1", "#ffbc75", "#c4afff"][i];
          return (
            <g fill={color}>
              <path d={`M0 0L${unit().x * 25} ${unit().y * 25}`} stroke={color} stroke-width="2" />
              <text x={unit().x * 36} y={unit().y * 36 + 4}>{axis}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
