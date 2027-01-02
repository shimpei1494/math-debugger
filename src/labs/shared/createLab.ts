import { createEffect, createSignal, createUniqueId } from "solid-js";
import type { Matrix } from "../../math/matrix";
import type { VectorPair } from "../../math/vectorPair";
import { playbackFor, start, stepDuration } from "./playback";

export const initialAngle = 60;
export const initialPair: VectorPair = { a: { x: 2, y: 1 }, b: { x: -1, y: 2 } };
export type LabInput = { mode: "angle" | "components"; angle: number; pair: VectorPair; factors: { s: number; t: number }; matrix: Matrix };
export type LabProps = { input: LabInput; onChange: (patch: Partial<LabInput>) => void };

export function createLab<T extends string>(props: LabProps, steps: readonly T[]) {
  const [playback, setPlayback] = createSignal(start);
  const { advance, seek, toggle } = playbackFor(steps.length);

  function edit(patch?: Partial<LabInput>) {
    if (patch) props.onChange(patch);
    setPlayback(start);
  }

  createEffect(
    () => playback(),
    state => {
      if (!state.playing) return;
      const timer = window.setTimeout(() => setPlayback(advance), stepDuration);
      return () => window.clearTimeout(timer);
    },
  );

  return {
    angleId: createUniqueId(),
    playback,
    step: () => steps[playback().index],
    edit,
    changeAngle: (angle: number) => edit({ angle }),
    reset: () => edit(props.input.mode === "angle" ? { angle: initialAngle } : { pair: initialPair }),
    rewind: () => setPlayback(start),
    seek: (index: number) => setPlayback(seek(index)),
    toggle: () => setPlayback(toggle),
  };
}
