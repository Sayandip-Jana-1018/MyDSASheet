import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLOURS, inkOn, oklchToSrgb, PALETTE_IDS, type Rgb } from '@/lib/glass/palette';
// @ts-expect-error a plain script
import { css } from '../scripts/colours.mjs';

const lum = ([r, g, b]: Rgb) => { const f = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a: Rgb, b: Rgb) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('the ten colours', () => {
  it('match the generated stylesheet', () => expect(readFileSync('src/styles/accents.css', 'utf8').replace(/\r/g, '')).toBe(css));
  for (const id of PALETTE_IDS) for (const mode of ['light', 'dark'] as const) {
    const fill = COLOURS[id][mode], [, c, h] = fill, k = c / 0.2;
    it(`${id}, ${mode}: words on buttons and coloured words can be read`, () => {
      expect(contrast(oklchToSrgb(...fill), oklchToSrgb(...inkOn(fill)))).toBeGreaterThanOrEqual(4.5);
      const strong = mode === 'dark' ? oklchToSrgb(0.82, 0.13 * k, h) : oklchToSrgb(0.4, 0.15 * k, h);
      const page = mode === 'dark' ? oklchToSrgb(0.29, 0.11 * Math.min(1.15, k), h) : oklchToSrgb(0.85, 0.085 * Math.min(1.15, k), h);
      expect(contrast(strong, page)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
