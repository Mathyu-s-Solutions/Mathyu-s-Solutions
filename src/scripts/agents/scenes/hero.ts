// Hero scene — "Agent HQ": a floating island where five agents build and ship
// software. Two type at their desks, one hauls code blocks onto a conveyor
// that feeds a deploy portal, one keeps an eye on the server rack and one
// (the AI agent) wanders around with a tablet. Hover an agent and it waves;
// click it and it does a happy spin. Events are echoed to the live terminal.

import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  Color,
  AdditiveBlending,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { Agent, ROLE, ROLE_LIST, agentMaterials, propTablet, roleMaterial } from '../robot';
import {
  Burst,
  MONO,
  Motes,
  canvasTexture,
  clamp,
  damp,
  glow,
  glyphTexture,
  pick,
  rand,
  roundRect,
  roundedRectPath,
  roundedRectShape,
} from '../kit';
import { currentAudience, onAudienceChange, type Palette } from '../palette';
import type { Stage, StageCtx } from '../view';

const TAGS = {
  es: {
    tech: ['web · next.js', 'ios · android', 'sre · 24/7', 'ci/cd', 'ai agent'],
    biz: ['Tu web', 'Tu app', 'Soporte', 'Entregas', 'IA'],
  },
  en: {
    tech: ['web · next.js', 'ios · android', 'sre · 24/7', 'ci/cd', 'ai agent'],
    biz: ['Your site', 'Your app', 'Support', 'Delivery', 'AI'],
  },
};

const GLYPHS = ['</>', '{ }', 'λ', '#', 'AI', '✓', '$_', '=>'];
const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

export function heroStage(ctx: StageCtx): Stage {
  const { el, reduced, lang } = ctx;
  let pal = ctx.palette;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const TARGET = new Vector3(0, 0.75, 0.15);
  const CAM_DIR = new Vector3(8.6, 7.4, 10.4).normalize();
  camera.position.copy(TARGET).addScaledVector(CAM_DIR, 18);
  camera.lookAt(TARGET);

  const hemi = new HemisphereLight(pal.hemiSky, pal.hemiGround, 1.7);
  const sun = new DirectionalLight(0xffffff, 2.3);
  sun.position.set(5, 9, 6);
  const rim = new DirectionalLight(pal.accent, 1.3);
  rim.position.set(-6, 4, -7);
  scene.add(hemi, sun, rim);

  const world = new Group();
  scene.add(world);
  const island = new Group();
  world.add(island);

  // ------------------------------------------------------------ island ----
  const sideMat = new MeshStandardMaterial({ color: pal.islandSide, roughness: 0.85 });
  const slab = new Mesh(new RoundedBoxGeometry(8.4, 0.7, 5.8, 4, 0.3), sideMat);
  slab.position.y = -0.35;
  island.add(slab);

  const gridGlow = canvasTexture(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff';
      c.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        const p = (i / 4) * w;
        c.beginPath();
        c.moveTo(p, 0);
        c.lineTo(p, h);
        c.moveTo(0, p);
        c.lineTo(w, p);
        c.stroke();
      }
    },
    true,
  );
  gridGlow.repeat.set(4, 2.7);
  const gridInk = canvasTexture(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c9d2da';
      c.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        const p = (i / 4) * w;
        c.beginPath();
        c.moveTo(p, 0);
        c.lineTo(p, h);
        c.moveTo(0, p);
        c.lineTo(w, p);
        c.stroke();
      }
    },
    true,
  );
  gridInk.repeat.set(4, 2.7);
  const topMat = new MeshStandardMaterial({ color: pal.island, roughness: 0.9, emissive: pal.accent });
  const top = new Mesh(new PlaneGeometry(7.9, 5.3), topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.004;
  island.add(top);

  const frameShape = roundedRectShape(8.06, 5.46, 0.3);
  frameShape.holes.push(roundedRectPath(7.9, 5.3, 0.24));
  const frameMat = new MeshBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.9 });
  const frame = new Mesh(new ShapeGeometry(frameShape, 12), frameMat);
  frame.rotation.x = -Math.PI / 2;
  frame.position.y = 0.008;
  island.add(frame);

  const underGlow = glow(pal.accent, 9, 0.3);
  underGlow.rotation.x = -Math.PI / 2;
  underGlow.position.y = -0.9;
  island.add(underGlow);

  // -------------------------------------------------------------- props ---
  const body = agentMaterials.body;
  const limb = agentMaterials.limb;
  const deskTopGeo = new RoundedBoxGeometry(1.55, 0.08, 0.78, 2, 0.03);
  const deskLegGeo = new CylinderGeometry(0.03, 0.03, 0.5, 8);
  const logoTex = canvasTexture(256, 128, (c, w, h) => {
    c.font = `700 64px ${MONO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#63f3a0';
    c.fillText('<MS/>', w / 2, h / 2);
  });
  const logoMat = new MeshBasicMaterial({ map: logoTex, transparent: true, toneMapped: false });

  function desk(x: number, z: number) {
    const g = new Group();
    g.position.set(x, 0, z);
    const t = new Mesh(deskTopGeo, body);
    t.position.y = 0.52;
    g.add(t);
    for (const [lx, lz] of [[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]]) {
      const l = new Mesh(deskLegGeo, limb);
      l.position.set(lx, 0.25, lz);
      g.add(l);
    }
    island.add(g);
    return g;
  }

  function laptop(parent: Group, x: number) {
    const g = new Group();
    g.position.set(x, 0.565, -0.12);
    const baseM = new Mesh(new RoundedBoxGeometry(0.58, 0.03, 0.4, 2, 0.012), limb);
    const lid = new Group();
    lid.position.set(0, 0.015, -0.19);
    lid.rotation.x = 0.28;
    const lidM = new Mesh(new RoundedBoxGeometry(0.58, 0.38, 0.022, 2, 0.01), limb);
    lidM.position.y = 0.19;
    const logo = new Mesh(new PlaneGeometry(0.34, 0.17), logoMat);
    logo.position.set(0, 0.19, 0.013);
    lid.add(lidM, logo);
    g.add(baseM, lid);
    parent.add(g);
  }

  const deskA = desk(-2.5, -1.35);
  laptop(deskA, 0);
  const mug = new Mesh(new CylinderGeometry(0.07, 0.06, 0.14, 14), roleMaterial(ROLE.coral).solid);
  mug.position.set(0.55, 0.63, 0.12);
  deskA.add(mug);

  const deskB = desk(-0.55, -1.35);
  laptop(deskB, -0.25);
  // a phone on a stand, screen toward the viewer: the mobile agent's build
  const phone = new Group();
  const phoneBody = new Mesh(new RoundedBoxGeometry(0.2, 0.38, 0.03, 2, 0.03), limb);
  const phoneScreen = new Mesh(new PlaneGeometry(0.165, 0.32), roleMaterial(ROLE.blue).glow);
  phoneScreen.position.z = 0.017;
  phone.add(phoneBody, phoneScreen);
  phone.position.set(0.45, 0.78, 0.1);
  phone.rotation.x = -0.2;
  deskB.add(phone);

  // server rack
  const rack = new Group();
  rack.position.set(2.75, 0, -1.75);
  const cab = new Mesh(new RoundedBoxGeometry(1.05, 2.0, 0.85, 3, 0.06), limb);
  cab.position.y = 1.0;
  const rackTex = canvasTexture(128, 256, (c, w, h) => {
    c.fillStyle = '#0d1115';
    c.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) {
      const y = 10 + r * 26.5;
      c.fillStyle = '#1c232a';
      roundRect(c, 6, y, w - 12, 21, 3);
      c.fill();
      c.fillStyle = '#2c353e';
      for (let k = 0; k < 6; k++) c.fillRect(12 + k * 9, y + 6, 5, 9);
    }
  });
  const face = new Mesh(new PlaneGeometry(0.9, 1.84), new MeshStandardMaterial({ map: rackTex, roughness: 0.6 }));
  face.position.set(0, 1.0, 0.428);
  rack.add(cab, face);
  const LED_ROWS = 9;
  const leds = new InstancedMesh(new BoxGeometry(0.065, 0.035, 0.012), new MeshBasicMaterial({ toneMapped: false }), LED_ROWS * 3);
  const dummy = new Object3D();
  const ledColor = new Color();
  for (let r = 0; r < LED_ROWS; r++) {
    for (let k = 0; k < 3; k++) {
      dummy.position.set(0.2 + k * 0.08, 1.0 + 0.92 - (r * 1.84) / LED_ROWS - 0.1, 0.436);
      dummy.updateMatrix();
      leds.setMatrixAt(r * 3 + k, dummy.matrix);
      leds.setColorAt(r * 3 + k, ledColor.setHex(ROLE.mint));
    }
  }
  rack.add(leds);
  island.add(rack);
  let ledT = 0;
  let rackAllGood = 0;

  // conveyor + deploy portal
  const conv = new Group();
  conv.position.set(-0.55, 0, 1.6);
  const convBody = new Mesh(new RoundedBoxGeometry(5.6, 0.32, 0.74, 2, 0.06), limb);
  convBody.position.y = 0.16;
  const beltTex = canvasTexture(
    128,
    32,
    (c, w, h) => {
      c.fillStyle = '#12171c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#28313a';
      for (let i = 0; i < 4; i++) c.fillRect(i * 32, 0, 12, h);
    },
    true,
  );
  beltTex.repeat.set(14, 1);
  const belt = new Mesh(new PlaneGeometry(5.5, 0.56), new MeshStandardMaterial({ map: beltTex, roughness: 0.7 }));
  belt.rotation.x = -Math.PI / 2;
  belt.position.y = 0.325;
  conv.add(convBody, belt);
  const railGeo = new BoxGeometry(5.5, 0.025, 0.025);
  for (const z of [-0.33, 0.33]) {
    const rail = new Mesh(railGeo, roleMaterial(ROLE.mint).glow);
    rail.position.set(0, 0.335, z);
    conv.add(rail);
  }
  island.add(conv);

  const portal = new Group();
  portal.position.set(2.45, 0.78, 1.6);
  portal.rotation.y = Math.PI / 2;
  const ring = new Mesh(new TorusGeometry(0.62, 0.07, 14, 64), roleMaterial(ROLE.mint).glow);
  const swirlTex = canvasTexture(256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(99,243,160,0.9)');
    g.addColorStop(0.6, 'rgba(99,243,160,0.25)');
    g.addColorStop(1, 'rgba(99,243,160,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(220,255,235,0.7)';
    c.lineWidth = 5;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let a = 0; a < Math.PI * 2.2; a += 0.05) {
        const r = 8 + a * 17;
        const x = w / 2 + Math.cos(a + (k * Math.PI * 2) / 3) * r;
        const y = h / 2 + Math.sin(a + (k * Math.PI * 2) / 3) * r;
        if (a === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
  });
  const swirl = new Mesh(
    new CircleGeometry(0.58, 48),
    new MeshBasicMaterial({ map: swirlTex, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }),
  );
  const orbiters: Mesh[] = [];
  const orbGeo = new SphereGeometry(0.045, 10, 8);
  for (let i = 0; i < 6; i++) {
    const o = new Mesh(orbGeo, roleMaterial(ROLE_LIST[i % ROLE_LIST.length]).glow);
    orbiters.push(o);
    portal.add(o);
  }
  portal.add(ring, swirl);
  island.add(portal);

  // crates of code blocks waiting to be shipped
  const cubeMats = GLYPHS.map((gph, i) => {
    const color = ROLE_LIST[i % ROLE_LIST.length];
    return new MeshStandardMaterial({ map: glyphTexture(hex(color), '#0b0f13', gph), roughness: 0.5 });
  });
  const cubeGeo = new RoundedBoxGeometry(0.36, 0.36, 0.36, 3, 0.05);
  const crates = new Group();
  crates.position.set(-3.55, 0, -0.35);
  [[0, 0.18, -0.2], [0, 0.18, 0.2], [0, 0.54, 0]].forEach(([x, y, z], i) => {
    const m = new Mesh(cubeGeo, cubeMats[i]);
    m.position.set(x, y, z);
    m.rotation.y = rand(-0.2, 0.2);
    crates.add(m);
  });
  island.add(crates);

  // a plant, because every office needs one
  const plant = new Group();
  plant.position.set(3.5, 0, 2.3);
  const pot = new Mesh(new CylinderGeometry(0.2, 0.15, 0.32, 16), limb);
  pot.position.y = 0.16;
  plant.add(pot);
  const leafMat = roleMaterial(ROLE.mint).solid;
  [[0, 0.5, 0, 0.22], [0.12, 0.66, 0.05, 0.16], [-0.1, 0.62, -0.04, 0.17]].forEach(([x, y, z, r]) => {
    const leaf = new Mesh(new SphereGeometry(r, 14, 10), leafMat);
    leaf.position.set(x, y, z);
    plant.add(leaf);
  });
  island.add(plant);

  // floating dashboards
  function panel(draw: (c: CanvasRenderingContext2D, w: number, h: number, p: Palette) => void, w: number, h: number) {
    const tex = canvasTexture(256, Math.round((256 * h) / w), (c, cw, ch) => draw(c, cw, ch, pal));
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }),
    );
    return { mesh: m, redraw: () => tex.redraw((c, cw, ch) => draw(c, cw, ch, pal)) };
  }
  const frameDraw = (c: CanvasRenderingContext2D, w: number, h: number, p: Palette) => {
    c.fillStyle = p.css.panel;
    roundRect(c, 3, 3, w - 6, h - 6, 18);
    c.fill();
    c.strokeStyle = p.css.line;
    c.lineWidth = 3;
    c.stroke();
  };
  const uptime = panel((c, w, h, p) => {
    frameDraw(c, w, h, p);
    c.lineWidth = 14;
    c.strokeStyle = p.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    c.beginPath();
    c.arc(62, h / 2, 34, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = p.css.accent;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(62, h / 2, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.92);
    c.stroke();
    c.fillStyle = p.css.ink;
    c.font = `700 34px ${MONO}`;
    c.fillText('99.98%', 112, h / 2 + 4);
    c.fillStyle = p.css.dim;
    c.font = `500 18px ${MONO}`;
    c.fillText('uptime · 30d', 114, h / 2 + 30);
  }, 1.5, 0.82);
  uptime.mesh.position.set(2.85, 3.35, -1.75);

  const bars = panel((c, w, h, p) => {
    frameDraw(c, w, h, p);
    const vals = [0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.92];
    vals.forEach((v, i) => {
      c.fillStyle = i === vals.length - 1 ? p.css.accent : p.dark ? 'rgba(99,243,160,0.45)' : 'rgba(31,163,90,0.45)';
      const bh = v * (h - 70);
      roundRect(c, 22 + i * 31, h - 22 - bh, 20, bh, 5);
      c.fill();
    });
    c.fillStyle = p.css.ink;
    c.font = `700 20px ${MONO}`;
    c.fillText('p95 148ms', 22, 36);
  }, 1.4, 0.95);
  bars.mesh.position.set(-1.55, 3.2, -1.95);

  const panels = [uptime, bars];
  panels.forEach((pn) => {
    pn.mesh.lookAt(camera.position);
    world.add(pn.mesh);
  });

  const motes = new Motes(60, [-4.5, 4.5, 0.2, 4.4, -3, 3], pal.accent, 0.07);
  world.add(motes.points);
  const burst = new Burst(160, 0.08);
  world.add(burst.points);

  // ------------------------------------------------------------- agents ---
  const web = new Agent(ROLE.mint);
  const mob = new Agent(ROLE.blue);
  const ops = new Agent(ROLE.amber);
  const ship = new Agent(ROLE.coral);
  const ai = new Agent(ROLE.violet);
  const crew = [web, mob, ops, ship, ai];
  web.root.position.set(-2.5, 0, -2.08);
  mob.root.position.set(-0.55, 0, -2.08);
  ops.root.position.set(1.5, 0, -0.95);
  ship.root.position.set(-2.95, 0, -0.35);
  ai.root.position.set(0.4, 0, 0.25);
  web.pose = mob.pose = 'type';
  ai.pose = 'hold';
  ai.hold(propTablet(ROLE.violet));
  crew.forEach((a) => island.add(a.root));

  // name tags (DOM, so they stay crisp and follow the audience toggle)
  const tagLayer = document.createElement('div');
  tagLayer.className = 'agent-tags';
  el.appendChild(tagLayer);
  const tags = crew.map((a) => {
    const t = document.createElement('span');
    t.className = 'agent-tag';
    const dot = document.createElement('i');
    dot.style.background = hex(a.color);
    const label = document.createElement('b');
    t.append(dot, label);
    tagLayer.appendChild(t);
    return { el: t, label };
  });
  const setTags = (aud: 'biz' | 'tech') => {
    TAGS[lang][aud].forEach((txt, i) => {
      tags[i].label.textContent = txt;
    });
  };
  setTags(currentAudience());
  onAudienceChange(setTags);

  // live terminal (technical audience only)
  const term = document.querySelector<HTMLElement>('.hero .terminal-body');
  const promptLine = term?.querySelector<HTMLElement>('.prompt-line') ?? null;
  let lastLog = 0;
  let clock = 0;
  function log(html: string, force = false) {
    if (!term || currentAudience() !== 'tech') return;
    if (!force && clock - lastLog < 1.1) return;
    lastLog = clock;
    const line = document.createElement('span');
    line.className = 'line line-new';
    line.innerHTML = html;
    term.insertBefore(line, promptLine);
    const lines = term.querySelectorAll('.line:not(.prompt-line)');
    if (lines.length > 6) lines[0].remove();
  }

  // ---------------------------------------------------------- behaviours --
  // carrier: crate → conveyor, forever
  type CS = 'toCrate' | 'pick' | 'toBelt' | 'drop';
  let cs: CS = 'pick';
  let cT = 0.8;
  let carriedMat = cubeMats[0];
  const beltCubes: { mesh: Mesh; x: number; on: boolean }[] = [];
  let build = 140;
  let deploys = 0;

  function spawnBeltCube(mat: MeshStandardMaterial) {
    let slot = beltCubes.find((b) => !b.on);
    if (!slot) {
      slot = { mesh: new Mesh(cubeGeo, mat), x: 0, on: false };
      conv.add(slot.mesh);
      beltCubes.push(slot);
    }
    slot.mesh.material = mat;
    slot.mesh.scale.setScalar(1);
    slot.mesh.visible = true;
    slot.x = -2.4;
    slot.on = true;
    slot.mesh.position.set(slot.x, 0.505, 0);
  }

  function updateCarrier(dt: number) {
    switch (cs) {
      case 'toCrate':
        ship.pose = 'walk';
        if (ship.walkTo(-2.95, -0.35, 0.95, dt)) {
          cs = 'pick';
          cT = 0.55;
          ship.heading = -Math.PI / 2;
        }
        break;
      case 'pick':
        cT -= dt;
        if (cT <= 0) {
          carriedMat = pick(cubeMats);
          const m = new Mesh(cubeGeo, carriedMat);
          ship.carry(m);
          if (!reduced) gsap.from(m.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 0.35, ease: 'back.out(2)' });
          ship.pose = 'carry';
          cs = 'toBelt';
        }
        break;
      case 'toBelt':
        if (ship.walkTo(-2.95, 0.98, 0.8, dt)) {
          cs = 'drop';
          cT = 0.4;
          ship.heading = 0;
        }
        break;
      case 'drop':
        cT -= dt;
        if (cT <= 0) {
          ship.carry(null);
          spawnBeltCube(carriedMat);
          ship.pose = 'walk';
          cs = 'toCrate';
          build++;
          log(`<span class="key">ci</span>: build <span class="str">#${build}</span> queued <span class="dim">· lint ✓ test ✓</span>`);
        }
        break;
    }
  }

  const portalWorld = new Vector3();
  function updateBelt(dt: number) {
    beltTex.offset.x -= dt * 0.55 * (14 / 5.5);
    for (const b of beltCubes) {
      if (!b.on) continue;
      b.x += dt * 0.55;
      const fade = clamp(1 - (b.x - 2.55) / 0.4);
      b.mesh.position.x = b.x;
      b.mesh.scale.setScalar(fade);
      if (fade <= 0) {
        b.on = false;
        b.mesh.visible = false;
        deploys++;
        portal.getWorldPosition(portalWorld);
        world.worldToLocal(portalWorld);
        burst.fire(portalWorld, ROLE_LIST, 26, 1.6);
        const typist = pick([web, mob]);
        typist.emote('cheer', 1.3);
        typist.smile(1.5);
        log(
          `<span class="ok">✓</span> deploy → <span class="key">prod</span> <span class="str">"${(rand(1.6, 3.2)).toFixed(1)}m"</span> <span class="dim">· ${deploys} today</span>`,
          true,
        );
      }
    }
  }

  // ops: rests, then walks over to check the rack
  type OS = 'idle' | 'toRack' | 'check' | 'back';
  let os: OS = 'idle';
  let oT = rand(4, 6);
  function updateOps(dt: number) {
    switch (os) {
      case 'idle':
        ops.pose = 'idle';
        ops.heading = 0.35;
        oT -= dt;
        if (oT <= 0) os = 'toRack';
        break;
      case 'toRack':
        ops.pose = 'walk';
        if (ops.walkTo(2.75, -0.85, 0.85, dt)) {
          os = 'check';
          oT = 2.6;
          ops.heading = Math.PI;
          ops.pose = 'point';
          rackAllGood = 2.6;
        }
        break;
      case 'check':
        oT -= dt;
        if (oT <= 0) {
          os = 'back';
          log(`<span class="ok">✓</span> sre: 12/12 healthy · p95 <span class="str">"148ms"</span>`);
        }
        break;
      case 'back':
        ops.pose = 'walk';
        if (ops.walkTo(1.5, -0.95, 0.85, dt)) {
          os = 'idle';
          oT = rand(6, 10);
        }
        break;
    }
  }

  // ai agent: wanders between spots, thinks, reports
  const PATROL: [number, number][] = [[0.4, 0.25], [1.45, 0.6], [-0.9, 0.55], [0.7, -0.55], [-1.5, -0.15]];
  let aiTarget = 1;
  let aiPause = 1.5;
  function updateAi(dt: number) {
    if (aiPause > 0) {
      aiPause -= dt;
      if (aiPause <= 0) {
        let next = aiTarget;
        while (next === aiTarget) next = Math.floor(Math.random() * PATROL.length);
        aiTarget = next;
      }
      return;
    }
    ai.pose = 'hold';
    const [x, z] = PATROL[aiTarget];
    if (ai.walkTo(x, z, 0.7, dt)) {
      aiPause = rand(2, 3.8);
      ai.heading = rand(-0.4, 0.8);
      if (Math.random() < 0.5) ai.emote('think', aiPause * 0.8);
      if (Math.random() < 0.45) log(`<span class="key">ai</span>: eval suite <span class="str">${rand(0.9, 0.98).toFixed(2)}</span> <span class="dim">· guardrails on</span>`);
    }
  }

  // typists occasionally stretch and look at you
  const typistBreak = new Map<Agent, number>([[web, rand(6, 12)], [mob, rand(9, 15)]]);
  function updateTypists(dt: number) {
    for (const [a, left] of typistBreak) {
      const next = left - dt;
      if (next <= 0) {
        a.emote(Math.random() < 0.5 ? 'idle' : 'wave', 2.2);
        typistBreak.set(a, rand(9, 16));
      } else typistBreak.set(a, next);
    }
  }

  // --------------------------------------------------------- interaction --
  const ray = new Raycaster();
  const groundPlane = new Plane(new Vector3(0, 1, 0), -1.25);
  const lookPoint = new Vector3();
  const pointer = new Vector2(0, 0);
  let pointerActive = false;
  let tiltX = 0;
  let tiltY = 0;
  let hovered: Agent | null = null;
  const hits = crew.map((a) => a.hit);

  function agentAt(ndc: Vector2): Agent | null {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hits, false)[0];
    return hit ? (hit.object.userData.agent as Agent) : null;
  }

  // ---------------------------------------------------- meet-the-crew game --
  const GREET = {
    es: ['¡Hola! 👋', '¡Qué tal! 😄', '¡Hola, hola!', '¡Un gusto! 🙌', '¡Bienvenido! ✨'],
    en: ['Hi! 👋', 'Hey there! 😄', 'Hello hello!', 'Nice to meet you! 🙌', 'Welcome! ✨'],
  };
  const met = new Set<Agent>();
  let celebrated = false;
  let tagReset = 0;
  function celebrate() {
    crew.forEach((a, i) => {
      window.setTimeout(() => {
        a.hop();
        a.root.getWorldPosition(headPos);
        world.worldToLocal(headPos);
        headPos.y += 1.4;
        burst.fire(headPos, ROLE_LIST, 36, 2.6);
      }, i * 140);
    });
    const toast = document.createElement('div');
    toast.className = 'stage-toast';
    toast.textContent = lang === 'es' ? '🎉 ¡Conociste a todo el equipo!' : '🎉 You met the whole crew!';
    el.appendChild(toast);
    window.setTimeout(() => toast.classList.add('out'), 3600);
    window.setTimeout(() => toast.remove(), 4200);
    log(`<span class="ok">✓</span> ${lang === 'es' ? 'equipo completo saludado 🎉' : 'whole crew greeted 🎉'}`, true);
  }

  // ------------------------------------------------------------ entrance --
  if (!reduced) {
    gsap.from(island.position, { y: -1.2, duration: 1.4, ease: 'power3.out' });
    gsap.from(island.scale, { x: 0.86, y: 0.86, z: 0.86, duration: 1.4, ease: 'power3.out' });
    crew.forEach((a, i) => {
      gsap.from(a.root.position, { y: 4, duration: 1, ease: 'bounce.out', delay: 0.45 + i * 0.14 });
    });
    panels.forEach((pn, i) => {
      gsap.from(pn.mesh.scale, { x: 0.001, y: 0.001, duration: 0.8, ease: 'back.out(2)', delay: 1.2 + i * 0.12 });
    });
  }

  // ---------------------------------------------------------------- theme --
  function theme(p: Palette) {
    pal = p;
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    rim.color.setHex(p.accent);
    rim.intensity = p.dark ? 1.3 : 0.5;
    sideMat.color.setHex(p.islandSide);
    topMat.color.setHex(p.island);
    topMat.emissive.setHex(p.accent);
    topMat.emissiveMap = p.dark ? gridGlow : null;
    topMat.emissiveIntensity = p.dark ? 0.17 : 0;
    topMat.map = p.dark ? null : gridInk;
    topMat.needsUpdate = true;
    frameMat.color.setHex(p.accent);
    (underGlow.material as MeshBasicMaterial).opacity = p.dark ? 0.3 : 0.1;
    motes.theme(p.accent, p.dark);
    panels.forEach((pn) => pn.redraw());
  }
  theme(pal);

  // ----------------------------------------------------------------- loop --
  const headPos = new Vector3();
  function update(dt: number, t: number) {
    clock = t;
    world.position.y = Math.sin(t * 0.8) * 0.06;
    tiltY = damp(tiltY, pointerActive ? clamp(pointer.x, -1.5, 1.5) * 0.11 : 0, 3, dt);
    tiltX = damp(tiltX, pointerActive ? clamp(pointer.y, -1.5, 1.5) * -0.03 : 0, 3, dt);
    world.rotation.set(tiltX, tiltY, 0);

    // heads follow the cursor, or look at the viewer when it's elsewhere
    if (pointerActive) {
      ray.setFromCamera(pointer, camera);
      if (!ray.ray.intersectPlane(groundPlane, lookPoint)) lookPoint.copy(camera.position);
    } else lookPoint.copy(camera.position);
    for (const a of crew) a.look = a.moveSpeed > 0.05 ? null : lookPoint;

    updateCarrier(dt);
    updateBelt(dt);
    updateOps(dt);
    updateAi(dt);
    updateTypists(dt);
    for (const a of crew) a.update(dt, t);

    // rack LEDs
    ledT -= dt;
    if (rackAllGood > 0) rackAllGood -= dt;
    if (ledT <= 0) {
      ledT = 0.12;
      for (let i = 0; i < LED_ROWS * 3; i++) {
        const r = Math.random();
        const c = rackAllGood > 0 ? ROLE.mint : r < 0.62 ? ROLE.mint : r < 0.75 ? ROLE.amber : r < 0.8 ? ROLE.blue : 0x1a2026;
        if (rackAllGood > 0 || Math.random() < 0.3) leds.setColorAt(i, ledColor.setHex(c));
      }
      if (leds.instanceColor) leds.instanceColor.needsUpdate = true;
    }

    // portal
    swirl.rotation.z -= dt * 2.2;
    ring.scale.setScalar(1 + Math.sin(t * 3) * 0.03);
    orbiters.forEach((o, i) => {
      const a = t * 1.6 + (i / orbiters.length) * Math.PI * 2;
      o.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0);
    });

    panels.forEach((pn, i) => {
      pn.mesh.position.y += Math.sin(t * 1.2 + i * 1.7) * 0.0025;
    });
    phoneScreen.material = roleMaterial(Math.sin(t * 1.3) > 0.7 ? ROLE.mint : ROLE.blue).glow;
    motes.update(dt, t);
    burst.update(dt);

    // project tags above heads
    const w = el.clientWidth;
    const h = el.clientHeight;
    crew.forEach((a, i) => {
      a.root.getWorldPosition(headPos);
      headPos.y += 1.78;
      headPos.project(camera);
      const x = (headPos.x * 0.5 + 0.5) * w;
      const y = (-headPos.y * 0.5 + 0.5) * h;
      tags[i].el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  }

  function resize(w: number, h: number) {
    const aspect = w / h;
    camera.aspect = aspect;
    const tanH = Math.tan((camera.fov * Math.PI) / 360);
    const needW = aspect < 0.9 ? 4.9 : 5.35;
    const dist = Math.max(needW / (tanH * aspect), 4.1 / tanH);
    camera.position.copy(TARGET).addScaledVector(CAM_DIR, dist);
    camera.lookAt(TARGET);
    // shift the framing: island sits a bit high and right, leaving the
    // bottom-left corner to the overlay card
    if (aspect > 0.9) camera.setViewOffset(w, h, -w * 0.03, h * 0.07, w, h);
    else camera.clearViewOffset();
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
      pointerActive = Math.abs(ndc.x) < 2.6 && Math.abs(ndc.y) < 2.2;
      const a = inside ? agentAt(ndc) : null;
      if (a !== hovered) {
        hovered = a;
        el.style.cursor = a ? 'pointer' : '';
        if (a && !a.busy) a.emote('wave', 1.4);
      }
    },
    tap(ndc) {
      const a = agentAt(ndc);
      if (!a) return;
      el.classList.add('tapped'); // hides the "tap the robots" hint
      a.hop();
      a.root.getWorldPosition(headPos);
      world.worldToLocal(headPos);
      headPos.y += 1.5;
      burst.fire(headPos, ROLE_LIST, 40, 2.2);
      const i = crew.indexOf(a);
      log(`<span class="key">${TAGS.en.tech[i].split(' ')[0]}</span>: ${lang === 'es' ? '¡hola! 👋' : 'hi there! 👋'}`, true);
      // the tag says hi for a moment
      tags[i].label.textContent = GREET[lang][i % GREET[lang].length];
      window.clearTimeout(tagReset);
      tagReset = window.setTimeout(() => setTags(currentAudience()), 1700);
      // little achievement: say hi to the whole crew
      met.add(a);
      if (met.size === crew.length && !celebrated) {
        celebrated = true;
        celebrate();
      }
    },
  };
}
