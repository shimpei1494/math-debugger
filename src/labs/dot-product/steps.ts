export const steps = ["components", "products", "sum", "projection"] as const;
export type Step = (typeof steps)[number];
