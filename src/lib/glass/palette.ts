/**
 * The ten colours. One choice tints the whole site: the liquid, the glass, buttons, the map, badges
 * and Boond. Each colour is one hue, so a page never mixes colours.
 * src/styles/accents.css is generated from this file (npm run colours); a test keeps them in step.
 */
export const PALETTE_IDS = ['violet', 'blue', 'teal', 'green', 'amber', 'orange', 'red', 'rose', 'pink', 'graphite'] as const;
export type PaletteId = (typeof PALETTE_IDS)[number];
export type GlassMode = 'light' | 'dark';
export type Rgb = [number, number, number];

/** Lightness, chroma and hue (OKLCH) of a filled button. */
type Lch = readonly [number, number, number];

/** Based on tweakcn themes (https://tweakcn.com, Apache-2.0). */
export const COLOURS: Record<PaletteId, { name: string; light: Lch; dark: Lch }> = {
  violet: { name: 'Violet', light: [0.54, 0.27, 287], dark: [0.58, 0.24, 290] },
  blue: { name: 'Blue', light: [0.62, 0.19, 260], dark: [0.66, 0.18, 260] },
  teal: { name: 'Teal', light: [0.54, 0.09, 203], dark: [0.77, 0.12, 198] },
  green: { name: 'Green', light: [0.72, 0.19, 150], dark: [0.77, 0.15, 163] },
  amber: { name: 'Amber', light: [0.77, 0.16, 70], dark: [0.77, 0.16, 70] },
  orange: { name: 'Orange', light: [0.7, 0.19, 48], dark: [0.7, 0.19, 48] },
  red: { name: 'Red', light: [0.65, 0.24, 27], dark: [0.7, 0.19, 23] },
  rose: { name: 'Rose', light: [0.57, 0.23, 0], dark: [0.7, 0.2, 0] },
  pink: { name: 'Pink', light: [0.67, 0.29, 341], dark: [0.67, 0.29, 341] },
  graphite: { name: 'Graphite', light: [0.49, 0, 147], dark: [0.71, 0, 147] },
};

export const DEFAULT_PALETTE: PaletteId = 'violet';

/** What is written on a filled button: white on a deep colour, near black on a bright one. */
export const inkOn = ([l, c, h]: Lch): Lch => (l < 0.6 ? [1, 0, 0] : [0.18, c * 0.2, h]);

/** Everything the liquid's shaders paint with: several depths of the one hue. */
export interface GlassPalette {
  /** The sea, top and bottom; then haze, a strand's edge, its body and its hot core. */
  a0: Rgb; a1: Rgb; c2: Rgb; c1: Rgb; vein: Rgb; glow: Rgb; tint: Rgb; tintK: number; tinted: Rgb;
  acc: Rgb; acc2: Rgb; rim: Rgb; shadow: number; light: number;
}

/** OKLCH to gamma-encoded sRGB, clamped. */
export function oklchToSrgb(L: number, C: number, hDeg: number): Rgb {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const encode = (linear: number) => {
    const x = Math.max(0, Math.min(1, linear));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  };
  return [
    encode(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    encode(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    encode(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function isPalette(id: string | null | undefined): id is PaletteId {
  return (PALETTE_IDS as readonly string[]).includes(id ?? '');
}

export function glassPalette(id: string | null | undefined, mode: GlassMode): GlassPalette {
  const [l, chroma, h] = COLOURS[isPalette(id) ? id : DEFAULT_PALETTE][mode];
  // The shaders were tuned for a chroma of 0.2; beyond that the deep shades would clip.
  const c = Math.min(1.15, chroma / 0.2);
  const acc = oklchToSrgb(l, chroma, h);
  if (mode === 'light') {
    return {
      a0: oklchToSrgb(0.97, 0.016 * c, h), a1: oklchToSrgb(0.925, 0.045 * c, h),
      c2: oklchToSrgb(0.875, 0.085 * c, h), c1: oklchToSrgb(0.81, 0.125 * c, h),
      vein: oklchToSrgb(0.75, 0.16 * c, h), glow: [1, 1, 1],
      tint: [1, 1, 1], tintK: 1.1, tinted: oklchToSrgb(0.86, 0.09 * c, h),
      acc, acc2: acc, rim: [1, 1, 1], shadow: 0.2, light: 1,
    };
  }
  return {
    a0: oklchToSrgb(0.11, 0.026 * c, h), a1: oklchToSrgb(0.165, 0.06 * c, h),
    // c1 is as bright as the wall gets behind words: white on it passes 4.5 to 1.
    c2: oklchToSrgb(0.27, 0.12 * c, h), c1: oklchToSrgb(0.43, 0.17 * c, h),
    vein: oklchToSrgb(0.66, 0.2 * c, h), glow: oklchToSrgb(0.97, 0.03 * c, h),
    tint: oklchToSrgb(0.17, 0.05 * c, h), tintK: 1,
    tinted: oklchToSrgb(0.38, 0.14 * c, h), acc, acc2: acc, rim: [1, 1, 1], shadow: 0.42, light: 0,
  };
}
