// Small shared toolkit for the agent scenes: easing maths, procedural canvas
// textures, blob shadows and a confetti burst. Everything here is generated at
// runtime — the 3D layer ships zero image or model files.

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PlaneGeometry,
  Points,
  PointsMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  Path,
  Vector3,
} from 'three';

// ---------------------------------------------------------------- maths ----
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
export const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};
export const easeOutBounce = (x: number) => {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};

/** Frame-rate independent exponential smoothing. */
export const damp = (a: number, b: number, lambda: number, dt: number) =>
  a + (b - a) * (1 - Math.exp(-lambda * dt));

/** Same as damp, but takes the short way round for angles. */
export function dampAngle(a: number, b: number, lambda: number, dt: number): number {
  const TAU = Math.PI * 2;
  const d = ((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  return a + d * (1 - Math.exp(-lambda * dt));
}

// -------------------------------------------------------------- textures ---
type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export interface LiveTexture extends CanvasTexture {
  redraw: (draw?: Draw) => void;
}

/** A texture painted with the 2D canvas API. `redraw()` repaints in place. */
export function canvasTexture(w: number, h: number, draw: Draw, repeat = false): LiveTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  let painter = draw;
  painter(ctx, w, h);
  const tex = new CanvasTexture(canvas) as LiveTexture;
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.redraw = (next?: Draw) => {
    if (next) painter = next;
    ctx.clearRect(0, 0, w, h);
    painter(ctx, w, h);
    tex.needsUpdate = true;
  };
  return tex;
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';
export const DISPLAY = '"Bricolage Grotesque Variable", "Bricolage Grotesque", ui-sans-serif, sans-serif';

/** Soft radial falloff — used for blob shadows and glows. */
let radialTex: CanvasTexture | null = null;
export function radialTexture(): CanvasTexture {
  if (radialTex) return radialTex;
  radialTex = canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  return radialTex;
}

/** A coloured tile with a glyph on it (code blocks on the conveyor, etc.). */
export function glyphTexture(bg: string, fg: string, glyph: string): CanvasTexture {
  return canvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = fg;
    ctx.font = `700 ${glyph.length > 2 ? 40 : 54}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, w / 2, h / 2 + 3);
  });
}

// --------------------------------------------------------------- shadows ---
const shadowGeo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const shadowMat = new MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  depthWrite: false,
  opacity: 0.5,
});
shadowMat.alphaMap = radialTexture();

export function setShadowOpacity(o: number) {
  shadowMat.opacity = o;
}

export function blobShadow(size = 0.95): Mesh {
  const m = new Mesh(shadowGeo, shadowMat);
  m.scale.set(size, 1, size);
  m.position.y = 0.006;
  m.renderOrder = 1;
  return m;
}

/** Flat additive glow disc (under-island light, lamp halos…). */
export function glow(color: number, size: number, opacity = 0.6): Mesh {
  const mat = new MeshBasicMaterial({
    color,
    transparent: true,
    depthWrite: false,
    opacity,
    blending: AdditiveBlending,
    alphaMap: radialTexture(),
  });
  return new Mesh(new PlaneGeometry(size, size), mat);
}

// ---------------------------------------------------------------- shapes ---
export function roundedRectShape(w: number, h: number, r: number): Shape {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

export function roundedRectPath(w: number, h: number, r: number): Path {
  const s = roundedRectShape(w, h, r);
  const p = new Path();
  p.curves = s.curves;
  return p;
}

// ---------------------------------------------------------------- burst ----
/** Confetti: a pooled particle burst. Squares read as paper bits. */
export class Burst {
  readonly points: Points;
  private pos: Float32Array;
  private col: Float32Array;
  private vel: Float32Array;
  private life: Float32Array;
  private cursor = 0;
  private readonly n: number;

  constructor(count = 120, size = 0.07) {
    this.n = count;
    this.pos = new Float32Array(count * 3).fill(9999);
    this.col = new Float32Array(count * 3);
    this.vel = new Float32Array(count * 3);
    this.life = new Float32Array(count);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new BufferAttribute(this.col, 3));
    const mat = new PointsMaterial({ size, vertexColors: true, transparent: true, depthWrite: false });
    this.points = new Points(geo, mat);
    this.points.frustumCulled = false;
  }

  fire(at: Vector3, colors: number[], amount = 40, power = 2.4) {
    const c = new Color();
    for (let k = 0; k < amount; k++) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.n;
      const a = Math.random() * Math.PI * 2;
      const up = rand(0.6, 1.2);
      this.pos.set([at.x, at.y, at.z], i * 3);
      this.vel.set([Math.cos(a) * rand(0.3, 1) * power * 0.5, up * power, Math.sin(a) * rand(0.3, 1) * power * 0.5], i * 3);
      c.setHex(pick(colors));
      this.col.set([c.r, c.g, c.b], i * 3);
      this.life[i] = rand(0.9, 1.5);
    }
  }

  update(dt: number) {
    let any = false;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      any = true;
      this.life[i] -= dt;
      const j = i * 3;
      this.vel[j + 1] -= 6 * dt;
      this.pos[j] += this.vel[j] * dt;
      this.pos[j + 1] += this.vel[j + 1] * dt;
      this.pos[j + 2] += this.vel[j + 2] * dt;
      if (this.life[i] <= 0) this.pos[j + 1] = 9999;
    }
    if (any) {
      (this.points.geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
      (this.points.geometry.getAttribute('color') as BufferAttribute).needsUpdate = true;
    }
  }
}

/** Ambient floating motes. Additive in dark mode, normal in light mode. */
export class Motes {
  readonly points: Points;
  private pos: Float32Array;
  private speed: Float32Array;
  private readonly box: [number, number, number, number, number, number];

  constructor(count: number, box: [number, number, number, number, number, number], color: number, size = 0.05) {
    this.box = box;
    this.pos = new Float32Array(count * 3);
    this.speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.pos[i * 3] = rand(box[0], box[1]);
      this.pos[i * 3 + 1] = rand(box[2], box[3]);
      this.pos[i * 3 + 2] = rand(box[4], box[5]);
      this.speed[i] = rand(0.08, 0.3);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(this.pos, 3));
    const mat = new PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: AdditiveBlending,
      alphaMap: radialTexture(),
    });
    this.points = new Points(geo, mat);
  }

  theme(color: number, dark: boolean) {
    const m = this.points.material as PointsMaterial;
    m.color.setHex(color);
    m.blending = dark ? AdditiveBlending : NormalBlending;
    m.opacity = dark ? 0.75 : 0.5;
    m.needsUpdate = true;
  }

  update(dt: number, t: number) {
    const [x0, x1, y0, y1] = this.box;
    for (let i = 0; i < this.speed.length; i++) {
      const j = i * 3;
      this.pos[j + 1] += this.speed[i] * dt;
      this.pos[j] += Math.sin(t * 0.6 + i) * 0.04 * dt;
      if (this.pos[j + 1] > y1) {
        this.pos[j + 1] = y0;
        this.pos[j] = rand(x0, x1);
      }
    }
    (this.points.geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
  }
}
