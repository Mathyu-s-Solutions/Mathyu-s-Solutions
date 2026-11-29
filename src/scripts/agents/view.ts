// View runtime: one small WebGL canvas per scene, all driven by the single
// GSAP ticker that already powers Lenis. A view only renders while it is on
// screen, caps its pixel ratio, and under prefers-reduced-motion renders one
// still frame instead of animating.

import {
  NeutralToneMapping,
  PerspectiveCamera,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  type Camera,
  type Scene,
} from 'three';
import gsap from 'gsap';
import { currentPalette, onThemeChange, type Palette } from './palette';
import { setShadowOpacity } from './kit';
import { themeAgents } from './robot';

export interface StageCtx {
  el: HTMLElement;
  reduced: boolean;
  small: boolean;
  lang: 'es' | 'en';
  palette: Palette;
}

export interface Stage {
  scene: Scene;
  camera: Camera;
  update(dt: number, t: number): void;
  resize?(w: number, h: number): void;
  theme?(p: Palette): void;
  /** Pointer in this view's NDC (may exceed ±1 when outside). */
  pointer?(ndc: Vector2, inside: boolean): void;
  tap?(ndc: Vector2): void;
}

interface View {
  el: HTMLElement;
  renderer: WebGLRenderer;
  stage: Stage;
  onScreen: boolean;
  alive: boolean;
  dirty: boolean;
  /** Keep running update() off-screen (render is still skipped). */
  alwaysUpdate: boolean;
}

const views: View[] = [];
let elapsed = 0;
let started = false;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame(_time: number, deltaMs: number) {
  const dt = Math.min(deltaMs / 1000, 1 / 20);
  elapsed += dt;
  if (document.hidden) return;
  for (const v of views) {
    if (!v.alive) continue;
    if (!reduced && !v.onScreen && !v.dirty) {
      if (v.alwaysUpdate) v.stage.update(dt, elapsed);
      continue;
    }
    if (reduced && !v.dirty) continue;
    if (reduced) {
      // settle every damped value, then hold the frame
      for (let i = 0; i < 90; i++) v.stage.update(1 / 60, elapsed + i / 60);
    } else {
      v.stage.update(dt, elapsed);
    }
    v.renderer.render(v.stage.scene, v.stage.camera);
    v.dirty = false;
  }
}

function themeAll(p: Palette) {
  themeAgents(p);
  setShadowOpacity(p.shadow);
  for (const v of views) {
    v.stage.theme?.(p);
    v.dirty = true;
  }
}

export function mountView(
  el: HTMLElement,
  build: (ctx: StageCtx) => Stage,
  opts: { maxDpr?: number; alwaysUpdate?: boolean } = {},
): View | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const small = window.matchMedia('(max-width: 760px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr ?? (small ? 1.5 : 1.75)));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'agents-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  el.appendChild(canvas);

  const palette = currentPalette();
  themeAgents(palette);
  setShadowOpacity(palette.shadow);
  const lang = (document.documentElement.lang || 'es').startsWith('en') ? 'en' : 'es';
  const stage = build({ el, reduced, small, lang, palette });
  const view: View = { el, renderer, stage, onScreen: true, alive: true, dirty: true, alwaysUpdate: !!opts.alwaysUpdate };

  const size = () => {
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    renderer.setSize(w, h, false);
    if (stage.resize) stage.resize(w, h);
    else if (stage.camera instanceof PerspectiveCamera) {
      stage.camera.aspect = w / h;
      stage.camera.updateProjectionMatrix();
    }
    view.dirty = true;
  };
  size();
  new ResizeObserver(size).observe(el);

  new IntersectionObserver(
    ([entry]) => {
      view.onScreen = entry.isIntersecting;
    },
    { rootMargin: '80px' },
  ).observe(el);

  if (stage.pointer) {
    const ndc = new Vector2();
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!view.onScreen) return;
        const r = el.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        const inside = Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
        stage.pointer?.(ndc, inside);
      },
      { passive: true },
    );
  }
  if (stage.tap) {
    el.addEventListener('click', (e) => {
      const r = el.getBoundingClientRect();
      stage.tap?.(
        new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1),
      );
    });
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    view.alive = false;
    el.classList.remove('is-live');
  });

  views.push(view);
  if (!started) {
    started = true;
    onThemeChange(themeAll);
    gsap.ticker.add(frame);
  }
  // first frame is drawn by the next tick; fade the canvas in right after
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-live')));
  return view;
}
