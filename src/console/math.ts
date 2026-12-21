const QUARTER = Math.PI / 2;

/** How many quarter-turn clicks the tail passed between two angles. */
export function crankSteps(fromRad: number, toRad: number): number {
  return Math.floor(toRad / QUARTER) - Math.floor(fromRad / QUARTER);
}

/** Camera distance at which a screen of this size covers the whole viewport. */
export function fillDistance(screenW: number, screenH: number, fovDeg: number, aspect: number): number {
  const t = 2 * Math.tan((fovDeg * Math.PI) / 360);
  return Math.min(screenH / t, screenW / (t * aspect));
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, n: number) => {
  const t = clamp01((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
