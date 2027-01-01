/** Left, top, right, bottom. */
export type Box = [number, number, number, number];

const join = (a: Box, b: Box): Box => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const area = (b: Box) => (b[2] - b[0]) * (b[3] - b[1]);

/** The same ground covered by at most `limit` boxes, joining first the ones that waste the least. */
export function foldBoxes(boxes: readonly Box[], limit: number): Box[] {
  const out = [...boxes].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  while (out.length > limit) {
    let at = 0;
    let least = Infinity;
    for (let i = 0; i + 1 < out.length; i++) {
      const waste = area(join(out[i], out[i + 1])) - area(out[i]) - area(out[i + 1]);
      if (waste < least) { least = waste; at = i; }
    }
    out.splice(at, 2, join(out[at], out[at + 1]));
  }
  return out;
}

/** Where the light comes from at time t, before anything leans it: x and y, not yet unit length. */
export function lightBase(t: number): [number, number] {
  return [-0.52 + Math.sin(t * 0.3) * 0.42, -0.85 + Math.cos(t * 0.23) * 0.16];
}
