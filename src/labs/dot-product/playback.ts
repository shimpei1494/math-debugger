export const steps = ["components", "products", "sum", "projection"] as const;
export type Step = (typeof steps)[number];
export const lastStep = steps.length - 1;
export const stepDuration = 3000;

export type Playback = { index: number; playing: boolean };
export const start: Playback = { index: 0, playing: false };

export function seek(index: number): Playback {
  return { index: Math.min(lastStep, Math.max(0, index)), playing: false };
}

export function toggle({ index, playing }: Playback): Playback {
  return { index: index === lastStep ? 0 : index, playing: !playing };
}

export function advance(state: Playback): Playback {
  if (!state.playing) return state;
  const index = state.index + 1;
  return { index, playing: index < lastStep };
}
