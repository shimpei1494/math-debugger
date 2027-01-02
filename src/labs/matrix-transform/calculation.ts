export const steps = ["input", "x", "y", "result"] as const;
export type Step = (typeof steps)[number];
