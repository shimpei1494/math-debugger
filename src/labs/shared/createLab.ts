import { createEffect, createSignal, createUniqueId } from "solid-js";
import { playbackFor, start, stepDuration } from "./playback";

export const initialAngle = 60;
export type LabProps = { angle: number; onAngleChange: (angle: number) => void };

export function createLab<T extends string>(props: LabProps, steps: readonly T[]) {
  const [playback, setPlayback] = createSignal(start);
  const { advance, seek, toggle } = playbackFor(steps.length);

  function changeAngle(angle: number) {
    props.onAngleChange(angle);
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
    changeAngle,
    reset: () => changeAngle(initialAngle),
    rewind: () => setPlayback(start),
    seek: (index: number) => setPlayback(seek(index)),
    toggle: () => setPlayback(toggle),
  };
}
