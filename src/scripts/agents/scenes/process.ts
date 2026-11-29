// Process scene — a scroll-scrubbed walk through the five delivery phases.
// The section is pinned (Motion.astro); its scroll progress lives in `bus`.
// The lead agent walks a road past five stations and works at each one:
//   01 discover  — whiteboard of sticky notes, magnifier, the idea bulb lights
//   02 design    — blueprint board, a wireframe phone being drawn
//   03 build     — blocks drop in and stack into a product
//   04 ship      — a rocket lifts off (scroll back and it lands again)
//   05 operate   — live heartbeat monitor and a turning satellite dish
// Scrolling backwards plays everything in reverse; the robot turns around.

import {
  BoxGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  AdditiveBlending,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Agent, ROLE, ROLE_LIST, agentMaterials, roleMaterial } from '../robot';
import { MONO, Motes, canvasTexture, clamp, damp, easeOutBounce, glow, lerp, roundRect, smooth } from '../kit';
import { bus, stationFloat, stationWork } from '../bus';
import type { Palette } from '../palette';
import type { Stage, StageCtx } from '../view';

const GAP = 4.6;
const X = [0, 1, 2, 3, 4].map((i) => i * GAP);

export function processStage(ctx: StageCtx): Stage {
  const { reduced } = ctx;
  let pal = ctx.palette;
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 2, 0.1, 120);

  const hemi = new HemisphereLight(pal.hemiSky, pal.hemiGround, 1.7);
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 9, 7);
  const rim = new DirectionalLight(pal.accent, 1.1);
  rim.position.set(-5, 4, -8);
  scene.add(hemi, sun, rim);

  const body = agentMaterials.body;
  const limb = agentMaterials.limb;

  // ------------------------------------------------------------- ground ---
  const roadMat = new MeshStandardMaterial({ color: pal.road, roughness: 0.9 });
  const road = new Mesh(new RoundedBoxGeometry(X[4] + 40, 0.2, 1.5, 3, 0.08), roadMat);
  road.position.set(X[4] / 2, -0.1, 0.4);
  scene.add(road);

  const trailMat = new MeshBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.9, toneMapped: false });
  const trail = new Mesh(new PlaneGeometry(1, 0.07), trailMat);
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(0, 0.004, 0.4);
  scene.add(trail);
  const trailBase = new Mesh(
    new PlaneGeometry(X[4] + 40, 0.07),
    new MeshBasicMaterial({ color: 0x808a94, transparent: true, opacity: 0.25 }),
  );
  trailBase.rotation.x = -Math.PI / 2;
  trailBase.position.set(X[4] / 2, 0.002, 0.4);
  scene.add(trailBase);

  // station pads with numbers painted on the road
  const padMat = new MeshStandardMaterial({ color: pal.island, roughness: 0.85 });
  const padGeo = new CylinderGeometry(1.35, 1.45, 0.18, 48);
  const ringGeo = new TorusGeometry(1.36, 0.035, 8, 72);
  const rings: MeshBasicMaterial[] = [];
  const numberTex = (n: number) =>
    canvasTexture(256, 128, (c, w, h) => {
      c.font = `700 92px ${MONO}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = 'rgba(128,140,150,0.55)';
      c.fillText(`0${n}`, w / 2, h / 2 + 6);
    });
  X.forEach((x, i) => {
    const pad = new Mesh(padGeo, padMat);
    pad.position.set(x - 0.35, -0.09, -1.35);
    const ringMat = new MeshBasicMaterial({ color: 0x5a6570, toneMapped: false });
    rings.push(ringMat);
    const ring = new Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x - 0.35, 0.005, -1.35);
    const num = new Mesh(
      new PlaneGeometry(0.9, 0.45),
      new MeshBasicMaterial({ map: numberTex(i + 1), transparent: true, depthWrite: false }),
    );
    num.rotation.x = -Math.PI / 2;
    num.position.set(x - 0.2, 0.006, 0.95);
    scene.add(pad, ring, num);
  });

  // ----------------------------------------------------------- stations ---
  // 01 · discover
  const s1 = new Group();
  s1.position.set(X[0] - 0.35, 0, -1.35);
  const board = new Mesh(new RoundedBoxGeometry(1.6, 1.05, 0.07, 2, 0.03), body);
  board.position.set(0, 1.25, -0.2);
  const boardLegGeo = new CylinderGeometry(0.03, 0.03, 0.75, 8);
  for (const lx of [-0.6, 0.6]) {
    const l = new Mesh(boardLegGeo, limb);
    l.position.set(lx, 0.37, -0.2);
    s1.add(l);
  }
  s1.add(board);
  const noteGeo = new BoxGeometry(0.3, 0.3, 0.02);
  const notes: Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const n = new Mesh(noteGeo, roleMaterial(ROLE_LIST[(i + 2) % ROLE_LIST.length]).solid);
    n.position.set(-0.5 + (i % 3) * 0.5, 1.47 - Math.floor(i / 3) * 0.42, -0.15);
    n.rotation.z = (i % 2 ? 1 : -1) * 0.08;
    notes.push(n);
    s1.add(n);
  }
  const magnifier = new Group();
  const lensRing = new Mesh(new TorusGeometry(0.26, 0.045, 10, 32), roleMaterial(ROLE.amber).solid);
  const lens = new Mesh(
    new CircleGeometry(0.24, 32),
    new MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.25, side: DoubleSide }),
  );
  const handle = new Mesh(new CylinderGeometry(0.035, 0.04, 0.32, 10), limb);
  handle.position.set(0.22, -0.26, 0);
  handle.rotation.z = 0.7;
  magnifier.add(lensRing, lens, handle);
  magnifier.position.set(0.25, 1.3, 0.2);
  s1.add(magnifier);
  const bulbMat = new MeshBasicMaterial({ color: 0x55606a, toneMapped: false });
  const bulb = new Mesh(new SphereGeometry(0.17, 20, 14), bulbMat);
  bulb.position.set(0, 2.15, -0.2);
  const bulbBase = new Mesh(new CylinderGeometry(0.08, 0.08, 0.1, 12), limb);
  bulbBase.position.set(0, 1.97, -0.2);
  const bulbGlow = glow(ROLE.amber, 1.1, 0);
  bulbGlow.position.set(0, 2.15, -0.25);
  s1.add(bulb, bulbBase, bulbGlow);
  scene.add(s1);

  // 02 · design
  const s2 = new Group();
  s2.position.set(X[1] - 0.35, 0, -1.35);
  const blueprintTex = canvasTexture(320, 210, (c, w, h) => {
    c.fillStyle = '#163a66';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.12)';
    c.lineWidth = 1;
    for (let x = 0; x < w; x += 16) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 0; y < h; y += 16) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,0.85)';
    c.lineWidth = 3;
    roundRect(c, 24, 22, 120, 166, 14);
    c.stroke();
    c.strokeRect(38, 40, 92, 36);
    c.strokeRect(38, 86, 42, 42);
    c.strokeRect(88, 86, 42, 42);
    c.strokeRect(38, 140, 92, 14);
    c.strokeRect(170, 22, 126, 74);
    c.strokeRect(170, 110, 58, 78);
    c.strokeRect(238, 110, 58, 78);
  });
  const bp = new Mesh(new PlaneGeometry(1.55, 1.0), new MeshBasicMaterial({ map: blueprintTex, toneMapped: false }));
  bp.position.set(0, 1.25, -0.16);
  const bpFrame = new Mesh(new RoundedBoxGeometry(1.7, 1.15, 0.06, 2, 0.03), limb);
  bpFrame.position.set(0, 1.25, -0.2);
  for (const lx of [-0.6, 0.6]) {
    const l = new Mesh(boardLegGeo, limb);
    l.position.set(lx, 0.37, -0.2);
    s2.add(l);
  }
  s2.add(bpFrame, bp);
  const wirePhone = new Group();
  const wireMat = new LineBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.95 });
  const wire = new LineSegments(new EdgesGeometry(new BoxGeometry(0.46, 0.86, 0.06)), wireMat);
  const wireScreen = new Mesh(
    new PlaneGeometry(0.38, 0.7),
    new MeshBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.12, side: DoubleSide, depthWrite: false }),
  );
  wirePhone.add(wire, wireScreen);
  wirePhone.position.set(0.95, 1.35, 0.35);
  s2.add(wirePhone);
  const swatches: Mesh[] = [ROLE.mint, ROLE.blue, ROLE.coral].map((c) => {
    const m = new Mesh(new SphereGeometry(0.08, 14, 10), roleMaterial(c).solid);
    s2.add(m);
    return m;
  });
  scene.add(s2);

  // 03 · build
  const s3 = new Group();
  s3.position.set(X[2] - 0.35, 0, -1.35);
  const blockGeo = new RoundedBoxGeometry(0.46, 0.46, 0.46, 3, 0.07);
  const blockSpots: [number, number, number][] = [
    [-0.25, 0.23, -0.25], [0.25, 0.23, -0.25], [-0.25, 0.23, 0.25], [0.25, 0.23, 0.25],
    [-0.25, 0.71, -0.25], [0.25, 0.71, -0.25], [-0.25, 0.71, 0.25], [0.25, 0.71, 0.25],
    [0, 1.19, 0],
  ];
  const blocks = blockSpots.map((p, i) => {
    const m = new Mesh(blockGeo, roleMaterial(i === 8 ? ROLE.mint : ROLE_LIST[(i + 1) % ROLE_LIST.length]).solid);
    m.position.set(...p);
    s3.add(m);
    return m;
  });
  const helper = new Agent(ROLE.amber, 0.85);
  helper.root.position.set(1.15, 0, 0.35);
  helper.heading = -1.2;
  helper.pose = 'type';
  s3.add(helper.root);
  scene.add(s3);

  // 04 · ship
  const s4 = new Group();
  s4.position.set(X[3] - 0.35, 0, -1.35);
  const launchPad = new Mesh(new CylinderGeometry(0.55, 0.65, 0.16, 28), limb);
  launchPad.position.y = 0.08;
  s4.add(launchPad);
  const rocket = new Group();
  const hull = new Mesh(new CylinderGeometry(0.26, 0.3, 1.0, 24), body);
  hull.position.y = 0.7;
  const nose = new Mesh(new ConeGeometry(0.26, 0.5, 24), roleMaterial(ROLE.coral).solid);
  nose.position.y = 1.45;
  const windowM = new Mesh(new CircleGeometry(0.1, 20), roleMaterial(ROLE.mint).glow);
  windowM.position.set(0, 0.85, 0.275);
  const finGeo = new BoxGeometry(0.04, 0.32, 0.26);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const fin = new Mesh(finGeo, roleMaterial(ROLE.coral).solid);
    fin.position.set(Math.sin(a) * 0.3, 0.35, Math.cos(a) * 0.3);
    fin.rotation.y = a;
    rocket.add(fin);
  }
  const flameMat = new MeshBasicMaterial({ color: ROLE.amber, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  const flame = new Mesh(new ConeGeometry(0.2, 0.6, 16), flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = 0.0;
  rocket.add(hull, nose, windowM, flame);
  rocket.position.y = 0.16;
  s4.add(rocket);
  const smokeGeo = new SphereGeometry(0.22, 12, 10);
  const smokeMat = new MeshStandardMaterial({ color: 0xdfe5ea, transparent: true, opacity: 0.6, roughness: 1, depthWrite: false });
  const smoke = Array.from({ length: 8 }, (_, i) => {
    const m = new Mesh(smokeGeo, smokeMat);
    m.userData.a = (i / 8) * Math.PI * 2;
    s4.add(m);
    return m;
  });
  scene.add(s4);

  // 05 · operate
  const s5 = new Group();
  s5.position.set(X[4] - 0.35, 0, -1.35);
  const stand = new Mesh(new CylinderGeometry(0.05, 0.05, 0.9, 10), limb);
  stand.position.set(0, 0.45, -0.15);
  const foot = new Mesh(new CylinderGeometry(0.32, 0.36, 0.06, 20), limb);
  foot.position.set(0, 0.03, -0.15);
  const monitor = new Mesh(new RoundedBoxGeometry(1.5, 0.95, 0.07, 2, 0.04), limb);
  monitor.position.set(0, 1.35, -0.15);
  const ecg: number[] = Array.from({ length: 64 }, () => 0.5);
  let ecgPhase = 0;
  const screenTex = canvasTexture(320, 200, (c, w, h) => drawMonitor(c, w, h));
  function drawMonitor(c: CanvasRenderingContext2D, w: number, h: number) {
    c.fillStyle = '#0b1014';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(99,243,160,0.12)';
    c.lineWidth = 1;
    for (let y = 30; y < h; y += 30) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = '#63f3a0';
    c.lineWidth = 4;
    c.lineJoin = 'round';
    c.beginPath();
    ecg.forEach((v, i) => {
      const x = (i / (ecg.length - 1)) * w;
      const y = h * 0.62 - (v - 0.5) * h * 0.7;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    });
    c.stroke();
    c.fillStyle = '#eef3f6';
    c.font = `700 30px ${MONO}`;
    c.fillText('99.98%', 18, 42);
    c.fillStyle = 'rgba(238,243,246,0.55)';
    c.font = `500 16px ${MONO}`;
    c.fillText('SLO · 24/7', 200, 38);
  }
  const screen = new Mesh(new PlaneGeometry(1.36, 0.82), new MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 1.35, -0.11);
  s5.add(stand, foot, monitor, screen);
  const dish = new Group();
  const dishBowl = new Mesh(new SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3.2), body);
  dishBowl.rotation.x = Math.PI / 2.4;
  const dishMast = new Mesh(new CylinderGeometry(0.04, 0.06, 0.9, 10), limb);
  dishMast.position.y = -0.45;
  const dishTip = new Mesh(new SphereGeometry(0.06, 12, 8), roleMaterial(ROLE.mint).glow);
  dishTip.position.set(0, 0.1, 0.32);
  dish.add(dishBowl, dishMast, dishTip);
  dish.position.set(1.15, 1.0, -0.35);
  s5.add(dish);
  const operator = new Agent(ROLE.blue, 0.85);
  operator.root.position.set(-1.05, 0, 0.35);
  operator.heading = 0.6;
  operator.pose = 'type';
  s5.add(operator.root);
  scene.add(s5);

  // ------------------------------------------------------------- the lead -
  const lead = new Agent(ROLE.mint);
  lead.root.position.set(X[0] + 1.0, 0, 0.4);
  scene.add(lead.root);
  const focus = new Vector3();

  const motes = new Motes(70, [-4, X[4] + 4, 0.3, 4, -3, 1], pal.accent, 0.06);
  scene.add(motes.points);

  // ------------------------------------------------------------------ loop -
  let shown = bus.process;
  let lastX = lead.root.position.x;
  let camX = X[0];
  let camDist = 7.4;

  function update(dt: number, t: number) {
    shown = reduced ? bus.process : damp(shown, bus.process, 7, dt);
    const p = shown;
    const s = stationFloat(p);
    const i0 = Math.floor(s);
    const f = s - i0;
    const i1 = Math.min(4, i0 + 1);
    const x = lerp(X[i0], X[i1], f) + 1.0;
    lead.root.position.x = x;

    // walking speed from actual displacement, so scrubbing drives the stride
    const vx = dt > 0 ? (x - lastX) / dt : 0;
    lastX = x;
    const speed = Math.abs(vx);
    const walking = speed > 0.15;
    lead.moveSpeed = walking ? clamp(speed, 0.3, 2.6) : 0;

    const nearest = Math.round(s);
    const work = (k: number) => stationWork(p, k);
    if (walking) {
      lead.pose = 'walk';
      lead.heading = vx > 0 ? Math.PI / 2 : -Math.PI / 2;
      lead.look = null;
    } else {
      lead.heading = -0.45;
      const k = nearest;
      lead.pose = (['think', 'point', 'type', work(3) > 0.45 ? 'cheer' : 'point', work(4) > 0.7 ? 'wave' : 'idle'] as const)[k];
      const st = [s1, s2, s3, s4, s5][k];
      focus.set(st.position.x, k === 3 ? rocket.position.y + 1.2 : k === 0 ? 2.0 : 1.3, st.position.z);
      lead.look = focus;
    }
    lead.update(dt, t);
    helper.update(dt, t);
    operator.update(dt, t);

    // station states
    rings.forEach((m, k) => {
      const w = work(k);
      const active = Math.abs(s - k) < 0.5;
      const target = active ? pal.accent : w >= 1 ? (pal.dark ? 0x2f7a56 : 0x8fd1ae) : 0x5a6570;
      m.color.lerp(tmpColor(target), clamp(dt * 8));
    });
    trail.scale.x = Math.max(0.001, x + 20);
    trail.position.x = -20 + trail.scale.x / 2;

    // 01 discover
    const w1 = work(0);
    magnifier.position.set(0.25 + Math.cos(t * 1.4) * 0.35, 1.3 + Math.sin(t * 2.1) * 0.18, 0.2);
    magnifier.rotation.z = Math.sin(t * 1.4) * 0.2;
    notes.forEach((n, k) => {
      const on = smooth(w1 * 6 - k * 0.6);
      n.scale.setScalar(Math.max(0.001, on));
    });
    const lit = smooth((w1 - 0.6) * 4);
    bulbMat.color.setHex(lit > 0.5 ? ROLE.amber : 0x55606a);
    (bulbGlow.material as MeshBasicMaterial).opacity = lit * (pal.dark ? 0.7 : 0.4);

    // 02 design
    const w2 = work(1);
    wirePhone.rotation.y = t * 0.7;
    wirePhone.scale.setScalar(Math.max(0.001, smooth(w2 * 2)));
    wireScreen.scale.y = Math.max(0.001, smooth(w2 * 1.6 - 0.4));
    swatches.forEach((m, k) => {
      const a = t * 1.5 + (k * Math.PI * 2) / 3;
      m.position.set(0.95 + Math.cos(a) * 0.5, 1.35 + Math.sin(a * 1.3) * 0.15, 0.35 + Math.sin(a) * 0.5);
      m.scale.setScalar(Math.max(0.001, smooth(w2 * 3 - 1 - k * 0.3)));
    });

    // 03 build
    const w3 = work(2);
    blocks.forEach((b, k) => {
      const d = clamp(w3 * blocks.length * 1.05 - k);
      b.visible = d > 0;
      b.position.y = blockSpots[k][1] + (1 - easeOutBounce(d)) * 2.4;
      b.rotation.y = (1 - d) * 1.2;
    });
    helper.pose = w3 > 0 && w3 < 1 ? 'type' : 'idle';
    helper.look = w3 >= 1 ? lead.root.position : null;

    // 04 ship
    const w4 = work(3);
    const lift = clamp((w4 - 0.35) / 0.65);
    rocket.position.y = 0.16 + lift * lift * 7;
    rocket.rotation.y = lift * 1.5;
    const burning = w4 > 0.2 && lift < 1;
    flame.visible = burning;
    flame.scale.set(1, 0.8 + Math.sin(t * 40) * 0.25 + lift * 1.2, 1);
    smoke.forEach((m, k) => {
      const age = (t * 0.8 + k / smoke.length) % 1;
      const r = 0.3 + age * 0.9;
      const show = clamp((w4 - 0.15) * 3) * (1 - clamp(lift * 1.6));
      m.position.set(Math.cos(m.userData.a) * r, 0.15 + age * 0.25, Math.sin(m.userData.a) * r);
      m.scale.setScalar(Math.max(0.001, (0.5 + age) * show));
    });

    // 05 operate
    const w5 = work(4);
    dish.rotation.y = Math.sin(t * 0.6) * 0.8;
    ecgPhase += dt * 9;
    if (ecgPhase >= 1) {
      ecgPhase = 0;
      ecg.shift();
      const beat = (Math.floor(t * 9) % 14);
      ecg.push(beat === 0 ? 0.95 : beat === 1 ? 0.15 : beat === 2 ? 0.62 : 0.5 + Math.random() * 0.03);
      screenTex.redraw();
    }
    operator.pose = w5 > 0.7 ? 'cheer' : 'type';

    // camera follows the lead with a little look-ahead
    camX = damp(camX, x - 0.4, reduced ? 100 : 4, dt);
    camera.position.set(camX + 0.9, 2.9 * (camDist / 7.4), camDist);
    camera.lookAt(camX + 0.2, 0.95, -0.5);
    motes.update(dt, t);
  }

  const _c = new Color();
  function tmpColor(hex: number) {
    return _c.setHex(hex);
  }

  function theme(p: Palette) {
    pal = p;
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    rim.color.setHex(p.accent);
    rim.intensity = p.dark ? 1.1 : 0.45;
    roadMat.color.setHex(p.road);
    padMat.color.setHex(p.island);
    trailMat.color.setHex(p.accent);
    wireMat.color.setHex(p.accent);
    (wireScreen.material as MeshBasicMaterial).color.setHex(p.accent);
    motes.theme(p.accent, p.dark);
  }
  theme(pal);

  function resize(w: number, h: number) {
    const aspect = w / h;
    camera.aspect = aspect;
    // narrow stages (phones) pull the camera back so a station still fits
    camDist = 7.4 * clamp(2.2 / aspect, 1, 1.6);
    camera.updateProjectionMatrix();
  }

  return { scene, camera, update, resize, theme };
}
