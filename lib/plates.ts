export const BAR_LB = 45;

/** Competition plates, heaviest first. Sizes are in metres. */
export const PLATES = [
  { lb: 55, color: "#c1121f", radius: 0.225, thickness: 0.027 },
  { lb: 45, color: "#0f4fa8", radius: 0.225, thickness: 0.0235 },
  { lb: 35, color: "#f0b400", radius: 0.2, thickness: 0.022 },
  { lb: 25, color: "#0b7a43", radius: 0.1625, thickness: 0.021 },
  { lb: 10, color: "#eceff1", radius: 0.114, thickness: 0.02 },
  { lb: 5, color: "#22262b", radius: 0.095, thickness: 0.016 },
  { lb: 2.5, color: "#9aa3ab", radius: 0.08, thickness: 0.013 }
] as const;

export type PlateLb = (typeof PLATES)[number]["lb"];

/** Plates for one side of the bar. The total must be a multiple of 5 lb. */
export function platesPerSide(totalLb: number): PlateLb[] {
  let left = (totalLb - BAR_LB) / 2;
  const side: PlateLb[] = [];
  for (const { lb } of PLATES) {
    while (left >= lb) {
      side.push(lb);
      left -= lb;
    }
  }
  return side;
}

/** "3 × 55, 1 × 35" */
export function describeSide(side: PlateLb[]): string {
  return PLATES.map(({ lb }) => [side.filter((p) => p === lb).length, lb])
    .filter(([count]) => count > 0)
    .map(([count, lb]) => `${count} × ${lb}`)
    .join(", ");
}
