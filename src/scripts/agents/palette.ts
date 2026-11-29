// Scene colours per site theme. Values are hand-matched to the oklch tokens in
// src/styles/tokens.css (WebGL needs sRGB hex, not oklch strings).

export interface Palette {
  dark: boolean;
  accent: number;
  body: number;
  limb: number;
  visor: number;
  island: number;
  islandSide: number;
  road: number;
  hemiSky: number;
  hemiGround: number;
  shadow: number; // blob shadow opacity
  css: { accent: string; ink: string; dim: string; panel: string; line: string };
}

const DARK: Palette = {
  dark: true,
  accent: 0x63f3a0,
  body: 0xeef1f4,
  limb: 0x2b333b,
  visor: 0x0a0e12,
  island: 0x1b2128,
  islandSide: 0x13171c,
  road: 0x181d23,
  hemiSky: 0xdfe8ff,
  hemiGround: 0x20262d,
  shadow: 0.55,
  css: {
    accent: '#63f3a0',
    ink: '#eef3f6',
    dim: 'rgba(238,243,246,0.55)',
    panel: 'rgba(16,22,28,0.82)',
    line: 'rgba(99,243,160,0.35)',
  },
};

const LIGHT: Palette = {
  dark: false,
  accent: 0x1fa35a,
  body: 0xffffff,
  limb: 0x3a434c,
  visor: 0x10161c,
  island: 0xe4e9ee,
  islandSide: 0xcfd7de,
  road: 0xdde3e8,
  hemiSky: 0xffffff,
  hemiGround: 0xaab4be,
  shadow: 0.22,
  css: {
    accent: '#1fa35a',
    ink: '#1d2329',
    dim: 'rgba(29,35,41,0.55)',
    panel: 'rgba(255,255,255,0.86)',
    line: 'rgba(31,163,90,0.4)',
  },
};

export function currentPalette(): Palette {
  return document.documentElement.getAttribute('data-theme') === 'light' ? LIGHT : DARK;
}

const listeners = new Set<(p: Palette) => void>();
let observing = false;

/** Subscribe to theme flips (the ThemeToggle rewrites html[data-theme]). */
export function onThemeChange(cb: (p: Palette) => void): void {
  listeners.add(cb);
  if (observing) return;
  observing = true;
  new MutationObserver(() => {
    const p = currentPalette();
    listeners.forEach((fn) => fn(p));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/** Current audience toggle ("biz" | "tech") with change notifications. */
export function currentAudience(): 'biz' | 'tech' {
  return document.documentElement.getAttribute('data-audience') === 'tech' ? 'tech' : 'biz';
}

export function onAudienceChange(cb: (a: 'biz' | 'tech') => void): void {
  new MutationObserver(() => cb(currentAudience())).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-audience'],
  });
}
