// "Elige tu negocio" diorama. A round plot where two agents build the
// storefront for the business type picked in the DOM (event `ms:biz`), while a
// third one plays customer: walks in, comes out with a bag, a coin pops up.
// A day/night cycle (sun, moon, stars, glowing windows, a little clock) sells
// the "your business keeps selling while you sleep" idea. Every DOM
// notification (`ms:ping`) also pops a coin out of the door.

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { Agent, ROLE, ROLE_LIST, propHardHat, propTablet } from '../robot';
import { Burst, DISPLAY, canvasTexture, clamp, damp, glow, lerp, radialTexture, rand, roundRect, smooth } from '../kit';
import { PLAYGROUND, type BizId } from '../../../data/playground';
import type { Palette } from '../palette';
import type { Stage, StageCtx } from '../view';

// ------------------------------------------------------------- toy kit ----
const C = {
  cream: 0xf6e9d4, brown: 0x9b5c3c, coral: 0xf0776a, white: 0xf7f9fb, dark: 0x2b333b,
  mint: 0x63f3a0, mintPastel: 0xc4ecd7, blue: 0x8ab8ff, blueDeep: 0x3d6fd6, amber: 0xf2c55c,
  grey: 0xa8b7c7, greyDeep: 0x6d8299, cardboard: 0xc9995d, violet: 0xb59cff, leaf: 0x4fbf7a,
  roofRed: 0xd9604f, brick: 0xb4523f,
};
const mats = new Map<number, MeshStandardMaterial>();
const M = (c: number) => {
  let m = mats.get(c);
  if (!m) {
    m = new MeshStandardMaterial({ color: c, roughness: 0.55 });
    mats.set(c, m);
  }
  return m;
};
/** Everything that lights up at night (windows, signs, crosses). */
const nightMats: MeshStandardMaterial[] = [];
const windowMat = new MeshStandardMaterial({ color: 0xa9d6f5, roughness: 0.15, metalness: 0.2, emissive: 0xffc96b, emissiveIntensity: 0 });
nightMats.push(windowMat);

function rbox(w: number, h: number, d: number, c: number | MeshStandardMaterial, x: number, y: number, z: number, r = 0.04) {
  const rad = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
  const m = new Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, rad)), typeof c === 'number' ? M(c) : c);
  m.position.set(x, y, z);
  return m;
}
function cyl(rt: number, rb: number, h: number, c: number, x: number, y: number, z: number, seg = 20) {
  const m = new Mesh(new CylinderGeometry(rt, rb, h, seg), M(c));
  m.position.set(x, y, z);
  return m;
}
function ball(r: number, c: number, x: number, y: number, z: number) {
  const m = new Mesh(new SphereGeometry(r, 18, 14), M(c));
  m.position.set(x, y, z);
  return m;
}
function grp(x: number, y: number, z: number, ...kids: Object3D[]) {
  const g = new Group();
  g.position.set(x, y, z);
  g.add(...kids);
  return g;
}
/** Triangular prism (gable roof). Ridge runs along z, or along x if `alongX`. */
function gable(w: number, h: number, len: number, c: number, x: number, y: number, z: number, alongX = false) {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  if (alongX) geo.rotateY(Math.PI / 2);
  const m = new Mesh(geo, M(c));
  m.position.set(x, y, z);
  return m;
}

const stripeCache = new Map<string, MeshStandardMaterial>();
function stripes(a: string, b: string, horizontal = false) {
  const key = `${a}${b}${horizontal}`;
  let m = stripeCache.get(key);
  if (!m) {
    const tex = canvasTexture(128, 128, (c, w, h) => {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? b : a;
        if (horizontal) c.fillRect(0, (i * h) / 8, w, h / 8);
        else c.fillRect((i * w) / 8, 0, w / 8, h);
      }
    });
    m = new MeshStandardMaterial({ map: tex, roughness: 0.7, side: DoubleSide });
    stripeCache.set(key, m);
  }
  return m;
}

function awning(w: number, a: string, b: string, y: number, z: number) {
  const mat = stripes(a, b);
  const top = new Mesh(new PlaneGeometry(w, 0.62), mat);
  top.rotation.x = -Math.PI / 2 + 0.5;
  top.position.set(0, 0, 0.27);
  const valance = new Mesh(new BoxGeometry(w, 0.13, 0.02), mat);
  valance.position.set(0, -0.2, 0.545);
  return grp(0, y, z, top, valance);
}

function sign(text: string, bg: string, fg: string, w: number, h: number, posts = false) {
  const tex = canvasTexture(512, Math.round((512 * h) / w), (c, cw, ch) => {
    c.fillStyle = bg;
    roundRect(c, 0, 0, cw, ch, ch * 0.2);
    c.fill();
    let size = ch * 0.6;
    c.font = `700 ${size}px ${DISPLAY}`;
    const tw = c.measureText(text).width;
    if (tw > cw * 0.86) size *= (cw * 0.86) / tw;
    c.font = `700 ${size}px ${DISPLAY}`;
    c.fillStyle = fg;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, cw / 2, ch / 2 + ch * 0.04);
  });
  const mat = new MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 });
  nightMats.push(mat);
  const face = new Mesh(new PlaneGeometry(w, h), mat);
  face.position.z = 0.032;
  const g = grp(0, 0, 0, rbox(w + 0.06, h + 0.06, 0.06, C.dark, 0, 0, 0, 0.02), face);
  if (posts) for (const sx of [-1, 1]) g.add(cyl(0.025, 0.025, 0.3, C.dark, sx * w * 0.32, -h / 2 - 0.12, 0, 8));
  return g;
}

function door(x: number, z: number, c: number, w = 0.5) {
  return grp(x, 0.45, z,
    rbox(w + 0.08, 0.92, 0.05, C.white, 0, 0, 0, 0.02),
    rbox(w, 0.84, 0.07, c, 0, -0.02, 0, 0.02),
    ball(0.035, C.amber, w * 0.32, -0.02, 0.05));
}
function win(w: number, h: number, x: number, y: number, z: number) {
  return grp(x, y, z, rbox(w + 0.08, h + 0.08, 0.05, C.white, 0, 0, 0, 0.02), rbox(w, h, 0.07, windowMat, 0, 0, 0, 0.02));
}

// --------------------------------------------------------------- props ----
function tree(x: number, z: number, s = 1) {
  return grp(x, 0, z, cyl(0.07 * s, 0.09 * s, 0.6 * s, C.brown, 0, 0.3 * s, 0, 10),
    ball(0.42 * s, C.leaf, 0, 0.85 * s, 0), ball(0.3 * s, C.leaf, 0.2 * s, 1.15 * s, 0.05), ball(0.26 * s, C.leaf, -0.2 * s, 1.08 * s, -0.08));
}
function plantPot(x: number, z: number, s = 1) {
  return grp(x, 0, z, cyl(0.14 * s, 0.11 * s, 0.24 * s, C.coral, 0, 0.12 * s, 0, 14), ball(0.2 * s, C.leaf, 0, 0.36 * s, 0));
}
function bench(x: number, z: number) {
  const g = grp(x, 0, z, rbox(0.9, 0.06, 0.32, C.brown, 0, 0.36, 0, 0.02), rbox(0.9, 0.26, 0.05, C.brown, 0, 0.55, -0.14, 0.02));
  for (const sx of [-0.38, 0.38]) g.add(rbox(0.05, 0.36, 0.28, C.dark, sx, 0.18, 0, 0.01));
  g.rotation.y = -0.5;
  return g;
}
function cafeTable(x: number, z: number) {
  const umbrella = new Mesh(new ConeGeometry(0.72, 0.3, 8), M(C.coral));
  umbrella.position.y = 1.4;
  const g = grp(x, 0, z,
    cyl(0.34, 0.34, 0.05, C.white, 0, 0.58, 0, 24), cyl(0.025, 0.025, 1.3, C.dark, 0, 0.7, 0, 8),
    cyl(0.18, 0.2, 0.03, C.dark, 0, 0.015, 0), umbrella);
  for (const sx of [-0.55, 0.55]) g.add(cyl(0.14, 0.14, 0.05, C.amber, sx, 0.38, 0.05), cyl(0.02, 0.02, 0.36, C.dark, sx, 0.18, 0.05, 6));
  return g;
}
function chalkboard(x: number, z: number) {
  const a = rbox(0.5, 0.72, 0.04, C.dark, 0, 0.34, 0.1, 0.02);
  a.rotation.x = -0.25;
  const b = rbox(0.5, 0.72, 0.04, C.brown, 0, 0.34, -0.1, 0.02);
  b.rotation.x = 0.25;
  const scribble = rbox(0.3, 0.04, 0.01, C.white, 0, 0.45, 0.14, 0.005);
  scribble.rotation.x = -0.25;
  const g = grp(x, 0, z, a, b, scribble);
  g.rotation.y = 0.5;
  return g;
}
function rack(x: number, z: number) {
  const g = grp(x, 0, z, cyl(0.02, 0.02, 1.0, C.dark, -0.4, 0.5, 0, 6), cyl(0.02, 0.02, 1.0, C.dark, 0.4, 0.5, 0, 6));
  const bar = cyl(0.018, 0.018, 0.84, C.dark, 0, 0.98, 0, 6);
  bar.rotation.z = Math.PI / 2;
  g.add(bar);
  [C.coral, C.blue, C.amber, C.violet].forEach((c, i) => g.add(rbox(0.18, 0.34, 0.05, c, -0.27 + i * 0.18, 0.76, 0, 0.02)));
  g.rotation.y = 0.6;
  return g;
}
function bag(c: number) {
  const handle = new Mesh(new TorusGeometry(0.06, 0.012, 6, 16, Math.PI), M(C.dark));
  handle.position.y = 0.14;
  return grp(0, 0, 0, rbox(0.2, 0.24, 0.09, c, 0, 0, 0, 0.02), handle);
}
function bags(x: number, z: number) {
  const g = grp(x, 0, z);
  [C.coral, C.amber, C.violet].forEach((c, i) => {
    const b = bag(c);
    b.position.set(-0.25 + i * 0.25, 0.12, (i % 2) * 0.1);
    b.rotation.y = (i - 1) * 0.3;
    g.add(b);
  });
  return g;
}
function books(x: number, z: number) {
  const g = grp(x, 0, z);
  [C.coral, C.blue, C.mint, C.amber, C.violet].forEach((c, i) => {
    const b = rbox(0.5 - i * 0.04, 0.09, 0.36, c, 0, 0.045 + i * 0.09, 0, 0.015);
    b.rotation.y = (i % 2 ? 1 : -1) * 0.15;
    g.add(b);
  });
  return g;
}
function flag(x: number, z: number) {
  const cloth = new Mesh(new PlaneGeometry(0.5, 0.32, 8, 1), new MeshStandardMaterial({ color: C.mint, side: DoubleSide, roughness: 0.6 }));
  cloth.position.set(0.27, 1.55, 0);
  cloth.userData.wave = true;
  return grp(x, 0, z, cyl(0.02, 0.02, 1.75, C.dark, 0, 0.875, 0, 8), cloth);
}
function fence(x: number, z: number, n = 5) {
  const g = grp(x, 0, z);
  for (let i = 0; i < n; i++) g.add(rbox(0.07, 0.42, 0.05, C.white, i * 0.22, 0.21, 0, 0.015));
  g.add(rbox(n * 0.22, 0.05, 0.03, C.white, ((n - 1) * 0.22) / 2, 0.3, 0.03, 0.01));
  return g;
}
function saleSign(x: number, z: number, top: string, bottom: string) {
  const tex = canvasTexture(256, 160, (c, w, h) => {
    c.fillStyle = '#ffffff';
    roundRect(c, 0, 0, w, h, 16);
    c.fill();
    c.fillStyle = '#2b333b';
    c.textAlign = 'center';
    c.font = `600 34px ${DISPLAY}`;
    c.fillText(top, w / 2, 52);
    c.fillStyle = '#d9604f';
    c.font = `800 46px ${DISPLAY}`;
    c.fillText(bottom, w / 2, 116);
  });
  const mat = new MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 });
  nightMats.push(mat);
  const board = new Mesh(new PlaneGeometry(0.8, 0.5), mat);
  board.position.set(0, 1.0, 0.03);
  const g = grp(x, 0, z, cyl(0.03, 0.03, 1.3, C.brown, 0, 0.65, 0, 8), rbox(0.86, 0.56, 0.04, C.dark, 0, 1.0, 0, 0.02), board);
  g.rotation.y = -0.35;
  return g;
}
function boxes(x: number, z: number) {
  const g = grp(x, 0, z);
  [[0, 0.2, 0], [0.42, 0.2, 0.05], [0.2, 0.6, 0]].forEach(([bx, by, bz]) => {
    g.add(rbox(0.4, 0.4, 0.4, C.cardboard, bx, by, bz, 0.02), rbox(0.41, 0.06, 0.41, 0xe2c08c, bx, by + 0.08, bz, 0.01));
  });
  return g;
}
function scooter(x: number, z: number) {
  const g = grp(x, 0, z);
  for (const wz of [-0.36, 0.36]) {
    const w = cyl(0.17, 0.17, 0.08, C.dark, 0, 0.17, wz, 18);
    w.rotation.z = Math.PI / 2;
    g.add(w);
  }
  g.add(rbox(0.26, 0.2, 0.7, C.coral, 0, 0.35, 0, 0.06), rbox(0.24, 0.07, 0.32, C.dark, 0, 0.5, -0.1, 0.03));
  const column = cyl(0.03, 0.03, 0.5, C.dark, 0, 0.62, 0.3, 8);
  column.rotation.x = -0.3;
  const bar = cyl(0.02, 0.02, 0.44, C.dark, 0, 0.86, 0.36, 8);
  bar.rotation.z = Math.PI / 2;
  g.add(column, bar, rbox(0.42, 0.36, 0.4, C.coral, 0, 0.74, -0.3, 0.04), rbox(0.43, 0.06, 0.41, C.mint, 0, 0.78, -0.3, 0.01));
  g.rotation.y = 0.9;
  return g;
}

// --------------------------------------------------------- hats & bits ----
function chefHat() {
  const puff = ball(0.24, C.white, 0, 0.26, 0);
  puff.scale.y = 0.75;
  return grp(0, -0.04, 0, cyl(0.19, 0.19, 0.22, C.white, 0, 0.08, 0), puff);
}
function mortarboard() {
  const g = grp(0, -0.02, 0, cyl(0.2, 0.22, 0.12, C.dark, 0, 0.04, 0), rbox(0.56, 0.04, 0.56, C.dark, 0, 0.12, 0, 0.01), ball(0.035, C.amber, 0.25, 0.08, 0.25));
  g.rotation.y = 0.4;
  return g;
}
function helmet() {
  const dome = new Mesh(new SphereGeometry(0.33, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(C.coral));
  dome.position.y = -0.1;
  return grp(0, 0, 0, dome, rbox(0.4, 0.04, 0.12, C.dark, 0, -0.06, 0.3, 0.01));
}

// ----------------------------------------------------------- buildings ----
interface Building {
  group: Group;
  hat?: () => Object3D;
  hold?: () => Object3D;
}

function makeBuilding(id: BizId, name: string, lang: 'es' | 'en'): Building {
  const g = new Group();
  const add = (...o: Object3D[]) => g.add(...o);
  switch (id) {
    case 'food': {
      const s = sign(name, '#f0776a', '#ffffff', 1.7, 0.42, true);
      s.position.set(0, 2.05, -0.15);
      add(rbox(2.6, 1.5, 1.6, C.cream, 0, 0.75, -0.7, 0.06), rbox(2.8, 0.14, 1.8, C.brown, 0, 1.57, -0.7),
        win(0.95, 0.6, -0.55, 0.82, 0.13), door(0.6, 0.13, C.brown), awning(2.3, '#f0776a', '#ffffff', 1.27, 0.1), s,
        cafeTable(2.05, -0.2), chalkboard(-2.0, -0.1), plantPot(-1.05, 0.4, 0.8));
      return { group: g, hat: chefHat };
    }
    case 'shop': {
      const s = sign(name, '#3d6fd6', '#ffffff', 1.8, 0.42, true);
      s.position.set(0, 2.12, -0.15);
      add(rbox(2.6, 1.6, 1.6, C.mintPastel, 0, 0.8, -0.7, 0.06), rbox(2.8, 0.14, 1.8, C.white, 0, 1.67, -0.7),
        win(1.3, 0.85, -0.45, 0.8, 0.13), door(0.78, 0.13, C.blueDeep, 0.45), awning(2.4, '#3d6fd6', '#ffffff', 1.36, 0.1), s,
        rack(-2.05, -0.3), bags(2.0, -0.15));
      return { group: g, hold: () => bag(C.coral) };
    }
    case 'health': {
      const crossMat = new MeshStandardMaterial({ color: C.mint, emissive: C.mint, emissiveIntensity: 0, roughness: 0.4 });
      nightMats.push(crossMat);
      const cross = grp(0, 2.08, -0.45, rbox(0.56, 0.18, 0.12, crossMat, 0, 0, 0, 0.03), rbox(0.18, 0.56, 0.12, crossMat, 0, 0, 0, 0.03),
        cyl(0.025, 0.025, 0.3, C.dark, 0, -0.4, 0, 8));
      const s = sign(name, '#ffffff', '#1fa35a', 1.5, 0.3);
      s.position.set(0, 1.22, 0.15);
      add(rbox(2.6, 1.55, 1.6, C.white, 0, 0.775, -0.7, 0.06), rbox(2.62, 0.12, 1.62, C.mint, 0, 1.22, -0.7, 0.02),
        rbox(2.75, 0.14, 1.75, 0xdfe7ee, 0, 1.62, -0.7), win(0.8, 0.88, 0, 0.47, 0.13),
        win(0.5, 0.45, -0.85, 0.72, 0.13), win(0.5, 0.45, 0.85, 0.72, 0.13), s, cross,
        plantPot(-0.62, 0.35, 0.8), plantPot(0.62, 0.35, 0.8), bench(2.05, -0.15), plantPot(-2.0, -0.3, 1.4));
      return { group: g, hold: () => propTablet(ROLE.mint) };
    }
    case 'school': {
      const clock = new Mesh(new CircleGeometry(0.2, 28), M(C.white));
      clock.position.set(0, 1.62, 0.215);
      const handA = rbox(0.02, 0.13, 0.01, C.dark, 0, 1.67, 0.225, 0.004);
      const handB = rbox(0.1, 0.02, 0.01, C.dark, 0.04, 1.62, 0.225, 0.004);
      const s = sign(name, '#2b333b', '#f2c55c', 1.6, 0.32);
      s.position.set(0, 1.12, 0.15);
      add(rbox(2.4, 1.35, 1.6, C.amber, 0, 0.675, -0.7, 0.06), gable(2.7, 0.78, 1.8, C.roofRed, 0, 1.35, -0.7),
        clock, handA, handB, door(0, 0.13, C.blueDeep, 0.55), win(0.45, 0.45, -0.8, 0.62, 0.13), win(0.45, 0.45, 0.8, 0.62, 0.13), s,
        books(2.0, -0.25), tree(-2.05, -0.5, 0.9), flag(1.55, 0.55));
      return { group: g, hat: mortarboard };
    }
    case 'home': {
      add(rbox(2.2, 1.25, 1.5, 0xeef3f8, 0, 0.625, -0.75, 0.05), gable(1.85, 0.8, 2.5, C.coral, 0, 1.25, -0.75, true),
        rbox(0.25, 0.55, 0.25, C.brick, 0.6, 1.75, -0.95, 0.02), door(0.45, 0.03, C.blueDeep, 0.42),
        win(0.5, 0.45, -0.5, 0.72, 0.03), saleSign(1.85, 0.55, name, lang === 'es' ? 'SE VENDE' : 'FOR SALE'),
        fence(-2.3, 0.45), tree(-2.0, -0.85, 1.05), plantPot(1.0, 0.25, 0.8));
      return { group: g, hat: propHardHat };
    }
    case 'delivery': {
      const roof = new Mesh(new CylinderGeometry(0.88, 0.88, 2.9, 24, 1, false, 0, Math.PI), M(C.greyDeep));
      roof.rotation.z = Math.PI / 2;
      roof.scale.set(0.5, 1, 1);
      roof.position.set(0, 1.4, -0.75);
      const roll = new Mesh(new PlaneGeometry(1.25, 0.92), stripes('#c3ccd6', '#9aa6b3', true));
      roll.position.set(-0.4, 0.5, 0.115);
      const s = sign(name, '#f0776a', '#ffffff', 1.5, 0.34);
      s.position.set(-0.1, 1.2, 0.15);
      add(rbox(2.8, 1.4, 1.7, C.grey, 0, 0.7, -0.75, 0.06), roof, rbox(1.35, 1.0, 0.05, C.dark, -0.4, 0.5, 0.1, 0.02), roll,
        door(0.85, 0.13, C.dark, 0.42), s, boxes(-2.15, -0.35), scooter(2.05, -0.05));
      return { group: g, hat: helmet };
    }
  }
}

// ---------------------------------------------------------------- stage ----
export function shopStage(ctx: StageCtx): Stage {
  const { el, reduced, lang } = ctx;
  let pal = ctx.palette;
  const copy = PLAYGROUND[lang];

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1.4, 0.1, 100);
  const TARGET = new Vector3(0, 0.8, 0.15);
  const DIR = new Vector3(5.2, 4.0, 8.4).normalize();

  const hemi = new HemisphereLight(pal.hemiSky, pal.hemiGround, 1.7);
  const sun = new DirectionalLight(0xffffff, 2.3);
  sun.position.set(4, 8, 6);
  const moonLight = new DirectionalLight(0x9db4ff, 0);
  moonLight.position.set(-4, 6, 5);
  const rim = new DirectionalLight(pal.accent, 1.0);
  rim.position.set(-5, 3, -6);
  scene.add(hemi, sun, moonLight, rim);

  const world = new Group();
  scene.add(world);

  // plot
  const baseMat = new MeshStandardMaterial({ color: pal.island, roughness: 0.9 });
  const base = new Mesh(new CylinderGeometry(3.4, 3.55, 0.45, 64), baseMat);
  base.position.y = -0.225;
  const ringMat = new MeshBasicMaterial({ color: pal.accent, toneMapped: false });
  const ring = new Mesh(new TorusGeometry(3.4, 0.035, 8, 96), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.005;
  const walkMat = new MeshStandardMaterial({ color: 0x2a323a, roughness: 0.85 });
  const walk = new Mesh(new PlaneGeometry(4.4, 1.05), walkMat);
  walk.rotation.x = -Math.PI / 2;
  walk.position.set(0, 0.006, 0.66);
  const under = glow(pal.accent, 9, 0.25);
  under.rotation.x = -Math.PI / 2;
  under.position.y = -0.7;
  world.add(base, ring, walk, under);

  // lamp post: the night light
  const bulbMat = new MeshBasicMaterial({ color: 0x55606a, toneMapped: false });
  const lampGlow = glow(0xffc96b, 1.6, 0);
  lampGlow.position.set(-2.55, 1.62, 1.36);
  const lamp = grp(-2.55, 0, 1.25, cyl(0.035, 0.05, 1.55, C.dark, 0, 0.775, 0, 8), new Mesh(new SphereGeometry(0.12, 14, 10), bulbMat));
  lamp.children[1].position.y = 1.62;
  world.add(lamp, lampGlow, tree(2.55, -1.55, 0.95));

  // sky: sun, moon and stars travelling behind the plot
  const sunBall = new Mesh(new SphereGeometry(0.34, 20, 14), new MeshBasicMaterial({ color: 0xffc55c, toneMapped: false }));
  const sunHalo = glow(0xffc55c, 1.3, 0.35);
  const moonBall = new Mesh(new SphereGeometry(0.26, 20, 14), new MeshBasicMaterial({ color: 0xe8eefc, toneMapped: false }));
  const moonHalo = glow(0x9db4ff, 1.1, 0.3);
  world.add(sunBall, sunHalo, moonBall, moonHalo);
  const starPos = new Float32Array(70 * 3);
  for (let i = 0; i < 70; i++) starPos.set([rand(-6, 6), rand(1.2, 5.5), rand(-5, -2.6)], i * 3);
  const starGeo = new BufferGeometry();
  starGeo.setAttribute('position', new BufferAttribute(starPos, 3));
  const starMat = new PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0, depthWrite: false, alphaMap: radialTexture() });
  world.add(new Points(starGeo, starMat));

  const burst = new Burst(140, 0.07);
  world.add(burst.points);

  // crew
  const builderA = new Agent(ROLE.mint);
  const builderB = new Agent(ROLE.blue);
  const shopper = new Agent(ROLE.violet, 0.9);
  builderA.root.position.set(-1.25, 0, 1.3);
  builderB.root.position.set(1.3, 0, 1.75);
  shopper.root.position.set(2.75, 0, 1.75);
  world.add(builderA.root, builderB.root, shopper.root);
  const crew = [builderA, builderB, shopper];

  // ------------------------------------------------------------- building --
  const cache = new Map<BizId, Building>();
  let current: Building | null = null;
  let currentId: BizId | null = null;
  let building = false;
  let buildDone = 0;
  let clock = 0;

  function faceShop(a: Agent) {
    const p = a.root.position;
    a.heading = Math.atan2(0 - p.x, -0.7 - p.z);
  }

  function build(id: BizId) {
    if (id === currentId) return;
    const old = current;
    if (old) {
      gsap.killTweensOf(old.group.scale);
      gsap.to(old.group.scale, {
        x: 0.001, y: 0.001, z: 0.001, duration: reduced ? 0 : 0.35, ease: 'back.in(2)',
        onComplete: () => { world.remove(old.group); },
      });
      if (!reduced) burst.fire(new Vector3(0, 1.2, -0.5), ROLE_LIST, 30, 2);
    }
    currentId = id;
    let b = cache.get(id);
    if (!b) {
      const name = copy.types.find((t) => t.id === id)?.sign ?? '';
      b = makeBuilding(id, name, lang);
      cache.set(id, b);
    }
    current = b;
    gsap.killTweensOf(b.group.scale);
    b.group.scale.setScalar(1);
    world.add(b.group);
    const parts = b.group.children;
    const delay = old && !reduced ? 0.35 : 0.1;
    if (!reduced) {
      parts.forEach((p, i) => {
        // a half-finished tween would leave the part mid-air: snap it home first
        gsap.killTweensOf(p.position);
        gsap.killTweensOf(p.scale);
        p.userData.home ??= p.position.clone();
        p.position.copy(p.userData.home as Vector3);
        p.scale.setScalar(1);
        gsap.from(p.position, { y: p.position.y + 3.2, duration: 0.75, ease: 'bounce.out', delay: delay + i * 0.1 });
        gsap.from(p.scale, { x: 0.4, y: 0.4, z: 0.4, duration: 0.5, ease: 'back.out(2)', delay: delay + i * 0.1 });
      });
    }
    building = true;
    buildDone = clock + delay + parts.length * 0.1 + 0.8;
    builderA.wear(b.hat ? b.hat() : null);
    builderB.hold(b.hold ? b.hold() : null);
    builderA.pose = builderB.pose = 'type';
    faceShop(builderA);
    faceShop(builderB);
  }

  // coins: every notification pops one out of the door
  const coinGeo = new CylinderGeometry(0.14, 0.14, 0.035, 24);
  const coinMat = new MeshStandardMaterial({ color: C.amber, metalness: 0.6, roughness: 0.3, emissive: 0x6b4a00, emissiveIntensity: 0.4 });
  function popCoin() {
    if (reduced || !current) return;
    const coin = new Mesh(coinGeo, coinMat);
    coin.rotation.x = Math.PI / 2;
    coin.position.set(rand(-0.3, 0.6), 0.9, 0.4);
    coin.scale.setScalar(0.01);
    world.add(coin);
    const tl = gsap.timeline({ onComplete: () => { world.remove(coin); } });
    tl.to(coin.scale, { x: 1, y: 1, z: 1, duration: 0.25, ease: 'back.out(3)' })
      .to(coin.position, { y: 2.6, duration: 1.1, ease: 'power2.out' }, 0)
      .to(coin.rotation, { z: Math.PI * 6, duration: 1.3, ease: 'power1.out' }, 0)
      .to(coin.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, ease: 'power2.in' }, 1.05);
    gsap.fromTo(current.group.scale, { y: 0.93 }, { y: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' });
  }
  window.addEventListener('ms:ping', popCoin);
  window.addEventListener('ms:biz', (e) => build((e as CustomEvent<BizId>).detail));
  build((el.dataset.biz as BizId) || 'food');

  // shopper: walks in, comes out with a bag
  type WS = 'rest' | 'in' | 'inside' | 'out';
  let ws: WS = 'rest';
  let wT = 2;
  function updateShopper(dt: number) {
    switch (ws) {
      case 'rest':
        shopper.pose = 'idle';
        wT -= dt;
        if (wT <= 0) {
          ws = 'in';
          shopper.hold(null);
        }
        break;
      case 'in':
        shopper.pose = 'walk';
        if (shopper.walkTo(0.55, 0.78, 0.85, dt)) {
          ws = 'inside';
          wT = 1.1;
          shopper.heading = Math.PI;
        }
        break;
      case 'inside':
        wT -= dt;
        if (wT <= 0) {
          ws = 'out';
          shopper.hold(bag(ROLE_LIST[Math.floor(Math.random() * ROLE_LIST.length)]));
          shopper.pose = 'hold';
          shopper.smile(2);
          popCoin();
        }
        break;
      case 'out':
        if (shopper.walkTo(2.75, 1.75, 0.85, dt)) {
          ws = 'rest';
          wT = rand(1.8, 3.2);
          shopper.heading = -0.5;
          shopper.emote('wave', 1.3);
        }
        break;
    }
  }

  // ---------------------------------------------------------- day / night --
  const clockEl = el.querySelector<HTMLElement>('.play-clock');
  let dayT = 0.08; // 0 = 7:00 a.m.; one full day every DAY_SECONDS
  const DAY_SECONDS = 24;
  let lastClock = '';
  let wasNight = false;
  const daySky = new Color();
  function fmtTime(hours: number) {
    const h24 = Math.floor(hours) % 24;
    const m = Math.floor(((hours % 1) * 60) / 10) * 10;
    const h12 = ((h24 + 11) % 12) + 1;
    const mm = String(m).padStart(2, '0');
    if (lang === 'es') return `${h12}:${mm} ${h24 < 12 ? 'a. m.' : 'p. m.'}`;
    return `${h12}:${mm} ${h24 < 12 ? 'am' : 'pm'}`;
  }

  // --------------------------------------------------------- interaction --
  const ray = new Raycaster();
  const lookPlane = new Plane(new Vector3(0, 1, 0), -1.2);
  const lookPoint = new Vector3();
  const pointer = new Vector2();
  let pointerIn = false;
  let tilt = 0;

  function hitTest(ndc: Vector2): Agent | 'shop' | null {
    ray.setFromCamera(ndc, camera);
    const a = ray.intersectObjects(crew.map((c) => c.hit), false)[0];
    if (a) return a.object.userData.agent as Agent;
    if (current && ray.intersectObject(current.group, true).length) return 'shop';
    return null;
  }

  function theme(p: Palette) {
    pal = p;
    baseMat.color.setHex(p.island);
    ringMat.color.setHex(p.accent);
    rim.color.setHex(p.accent);
    walkMat.color.setHex(p.dark ? 0x2a323a : 0xd2d9e0);
    (under.material as MeshBasicMaterial).opacity = p.dark ? 0.25 : 0.08;
    daySky.setHex(p.hemiSky);
  }
  theme(pal);

  const moonTint = new Color(0x8fa6ff);
  function update(dt: number, t: number) {
    clock = t;
    tilt = damp(tilt, pointerIn ? clamp(pointer.x, -1.2, 1.2) * 0.12 : 0, 3, dt);
    world.rotation.y = tilt;

    // day / night
    dayT = (dayT + dt / DAY_SECONDS) % 1;
    const hours = 7 + dayT * 24;
    const hod = hours % 24;
    const night = smooth((dayT - 0.5) / 0.08) * (1 - smooth((dayT - 0.9) / 0.08));
    hemi.intensity = lerp(1.7, 0.5, night);
    hemi.color.copy(daySky).lerp(moonTint, night);
    sun.intensity = lerp(2.3, 0.12, night);
    moonLight.intensity = lerp(0, 1.0, night);
    for (const m of nightMats) m.emissiveIntensity = night * (m === windowMat ? 1.1 : 0.85);
    bulbMat.color.setHex(night > 0.4 ? 0xffd27a : 0x55606a);
    (lampGlow.material as MeshBasicMaterial).opacity = night * (pal.dark ? 0.9 : 0.6);
    starMat.opacity = night * (pal.dark ? 0.9 : 0.5);
    const sunA = clamp((hod - 6) / 14) * Math.PI; // 6:00 → 20:00
    sunBall.position.set(-Math.cos(sunA) * 5.2, 0.2 + Math.sin(sunA) * 3.6, -4.4);
    sunHalo.position.copy(sunBall.position).z -= 0.05;
    const nightH = (hod - 20 + 24) % 24; // 0 at 20:00 … 10 at 6:00
    const moonA = clamp(nightH / 10) * Math.PI;
    moonBall.position.set(-Math.cos(moonA) * 5.2, 0.2 + Math.sin(moonA) * 3.4, -4.4);
    moonHalo.position.copy(moonBall.position).z -= 0.05;
    sunBall.visible = sunHalo.visible = sunBall.position.y > -0.1;
    moonBall.visible = moonHalo.visible = moonBall.position.y > -0.1 && nightH < 10.5;

    const isNight = night > 0.5;
    if (isNight !== wasNight) {
      wasNight = isNight;
      el.dataset.night = isNight ? '1' : '0';
    }
    if (clockEl) {
      const txt = isNight ? `🌙 ${fmtTime(hours)} · ${copy.clockNight}` : `☀️ ${fmtTime(hours)} · ${copy.clockDay}`;
      if (txt !== lastClock) {
        lastClock = txt;
        clockEl.textContent = txt;
      }
    }

    // crew
    if (building && t > buildDone) {
      building = false;
      builderA.pose = builderB.pose = 'idle';
      builderA.emote('cheer', 1.6);
      builderB.emote('cheer', 1.6);
      builderA.smile(2);
      builderB.smile(2);
      if (!reduced) burst.fire(new Vector3(0, 2.2, -0.4), ROLE_LIST, 44, 2.6);
    }
    if (pointerIn) {
      ray.setFromCamera(pointer, camera);
      if (!ray.ray.intersectPlane(lookPlane, lookPoint)) lookPoint.copy(camera.position);
    } else lookPoint.copy(camera.position);
    if (!building) {
      builderA.heading = 0.35;
      builderB.heading = -0.45;
      builderA.look = builderB.look = lookPoint;
    } else builderA.look = builderB.look = null;
    shopper.look = shopper.moveSpeed > 0.05 ? null : lookPoint;
    updateShopper(dt);
    for (const a of crew) a.update(dt, t);

    // waving flag (school)
    current?.group.traverse((o) => {
      if (o.userData.wave) o.rotation.y = Math.sin(t * 3) * 0.25;
    });
    burst.update(dt);
  }

  function resize(w: number, h: number) {
    const aspect = w / h;
    camera.aspect = aspect;
    const tanH = Math.tan((camera.fov * Math.PI) / 360);
    const dist = Math.max(4.0 / (tanH * aspect), 3.2 / tanH);
    camera.position.copy(TARGET).addScaledVector(DIR, dist);
    camera.lookAt(TARGET);
    camera.updateProjectionMatrix();
  }

  return {
    scene,
    camera,
    update,
    resize,
    theme,
    pointer(ndc, inside) {
      pointer.copy(ndc);
      pointerIn = inside;
      el.style.cursor = inside && hitTest(ndc) ? 'pointer' : '';
    },
    tap(ndc) {
      const hit = hitTest(ndc);
      if (hit === 'shop') popCoin();
      else if (hit) {
        hit.hop();
        const p = hit.root.position.clone();
        p.y += 1.6;
        burst.fire(p, ROLE_LIST, 30, 2);
      }
    },
  };
}
