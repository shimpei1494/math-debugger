import { Show } from "solid-js";
import type { Vector } from "../../math/vectorPair";
import { colors, type Plane } from "../shared/VectorPlane";
import type { Step } from "./calculation";

type Props = { plane: Plane; a: Vector; result: Vector; step: Step; rotation: boolean };

export function MatrixGuide(props: Props) {
  const origin = () => `translate(${props.plane.x(0)} ${props.plane.y(0)})`;
  const dx = () => props.plane.x(props.result.x) - props.plane.x(0);
  const dy = () => props.plane.y(props.result.y) - props.plane.y(0);
  const radius = () => Math.hypot(dx(), dy()) * 0.46;
  const angle = () => -Math.atan2(props.a.y, props.a.x) * 180 / Math.PI;
  const row = () => props.step === "x" || props.step === "y";

  return (
    <g transform={origin()}>
      <Show when={row()}>
        <path d={`M0 0H${dx()}V${dy()}`} stroke={colors.result} stroke-width="2" stroke-dasharray="4 4" fill="none" />
        <path d={props.step === "x" ? `M0 0H${dx()}` : `M${dx()} 0V${dy()}`}
          stroke={colors.b} stroke-width="4" stroke-linecap="round" />
        <circle cx={dx()} cy={props.step === "x" ? 0 : dy()} r="5" fill={colors.b} />
      </Show>
      <Show when={!row() && props.rotation && radius() > 16}>
        <g transform={`rotate(${angle()})`} fill={colors.result}>
          <path d={`M0 0H${radius()}A${radius()} ${radius()} 0 0 0 0 ${-radius()}Z`} fill-opacity=".12" />
          <path d={`M${radius()} 0A${radius()} ${radius()} 0 0 0 0 ${-radius()}`}
            fill="none" stroke={colors.result} stroke-width="2" />
          <path transform={`translate(2 ${-radius()})`} d="M0 0L11 -4L10 5Z" />
        </g>
      </Show>
    </g>
  );
}
