// Parade — agents strolling left to right along the top edge of the footer,
// carrying code blocks, gears and tablets, holding balloons. Hover one and it
// stops to wave at you; click it for a happy spin and a pop of confetti.

import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Agent, ROLE_LIST, propBalloon, propGear, propHardHat, propTablet } from '../robot';
import { Burst, clamp, glyphTexture, pick, rand } from '../kit';
import type { Palette } from '../palette';
import type { Stage, StageCtx } from '../view';

type Kind = 'cube' | 'balloon' | 'tablet' | 'gear' | 'builder' | 'free';
const KINDS: Kind[] = ['cube', 'balloon', 'tablet', 'gear', 'builder', 'free', 'cube', 'balloon'];
const GLYPHS = ['</>', '{ }', 'λ', 'AI', '✓', '#'];
const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

interface Walker {
  agent: Agent;
  speed: number;
  kind: Kind;
  stopped: number;
}

export function paradeStage(ctx: StageCtx): Stage {
  const { el, small } = ctx;
  let pal = ctx.palette;
  const scene = new Scene();
  const FOV = 18;
  const camera = new PerspectiveCamera(FOV, 8, 0.1, 80);
  const hemi = new HemisphereLight(pal.hemiSky, pal.hemiGround, 1.8);
  const sun = new DirectionalLight(0xffffff, 2.3);
  sun.position.set(3, 6, 8);
  const rim = new DirectionalLight(pal.accent, 1.2);
  rim.position.set(-4, 3, -5);
  scene.add(hemi, sun, rim);

  const cubeGeo = new RoundedBoxGeometry(0.36, 0.36, 0.36, 3, 0.05);
  const cubeMats = GLYPHS.map(
    (g, i) => new MeshStandardMaterial({ map: glyphTexture(hex(ROLE_LIST[i % ROLE_LIST.length]), '#0b0f13', g), roughness: 0.5 }),
  );
  const burst = new Burst(120, 0.07);
  scene.add(burst.points);

  const VIEW_H = small ? 2.5 : 2.3;
  let halfW = 10;
  const walkers: Walker[] = [];

  function dress(w: Walker) {
    const a = w.agent;
    a.carry(null);
    a.hold(null);
    a.wear(null);
    a.pose = 'walk';
    switch (w.kind) {
      case 'cube':
        a.carry(new Mesh(cubeGeo, pick(cubeMats)));
        a.pose = 'carry';
        break;
      case 'builder':
        a.wear(propHardHat());
        a.carry(new Mesh(cubeGeo, pick(cubeMats)));
        a.pose = 'carry';
        break;
      case 'gear':
        a.carry(propGear(pick(ROLE_LIST)));
        a.pose = 'carry';
        break;
      case 'balloon':
        a.hold(propBalloon(pick(ROLE_LIST)));
        a.pose = 'hold';
        break;
      case 'tablet':
        a.hold(propTablet(pick(ROLE_LIST)));
        a.pose = 'hold';
        break;
      default:
        break;
    }
  }

  function makeWalker(x: number): Walker {
    const agent = new Agent(pick(ROLE_LIST), 1);
    agent.root.position.set(x, 0, rand(-0.5, 0.25));
    agent.heading = Math.PI / 2;
    agent.root.rotation.y = Math.PI / 2;
    const w: Walker = { agent, speed: rand(0.55, 0.95), kind: pick(KINDS), stopped: 0 };
    dress(w);
    scene.add(agent.root);
    return w;
  }

  function populate(n: number) {
    while (walkers.length < n) {
      const i = walkers.length;
      const x = -halfW + ((i + 0.5) / n) * halfW * 2 + rand(-0.6, 0.6);
      walkers.push(makeWalker(x));
    }
    while (walkers.length > n) {
      const w = walkers.pop();
      if (w) scene.remove(w.agent.root);
    }
  }

  const ray = new Raycaster();
  let hovered: Walker | null = null;
  const tmp = new Vector3();

  function walkerAt(ndc: Vector2): Walker | null {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(walkers.map((w) => w.agent.hit), false)[0];
    if (!hit) return null;
    return walkers.find((w) => w.agent.hit === hit.object) ?? null;
  }

  function update(dt: number, t: number) {
    // keep a polite distance from whoever walks ahead
    const sorted = [...walkers].sort((a, b) => a.agent.root.position.x - b.agent.root.position.x);
    sorted.forEach((w, i) => {
      const a = w.agent;
      const p = a.root.position;
      if (w === hovered || w.stopped > 0) {
        if (w !== hovered) w.stopped -= dt;
        a.moveSpeed = 0;
        a.heading = 0.15;
        if (!a.busy) a.emote('wave', 0.6);
        a.update(dt, t);
        return;
      }
      let v = w.speed;
      const ahead = sorted[i + 1];
      if (ahead) {
        const gap = ahead.agent.root.position.x - p.x;
        if (gap < 1.15) v = Math.min(v, ahead.agent.moveSpeed * 0.9);
      }
      p.x += v * dt;
      a.moveSpeed = v;
      a.heading = Math.PI / 2;
      if (w.kind === 'free' && Math.random() < 0.0015) a.emote('wave', 1.2);
      if (w.kind === 'gear') a.carryAnchor.children[0]?.rotateZ(dt * 3);
      if (p.x > halfW + 1.3) {
        const minX = Math.min(...walkers.map((o) => o.agent.root.position.x));
        p.x = Math.min(-halfW - 1.3, minX - 1.3) - rand(0, 1.2);
        p.z = rand(-0.5, 0.25);
        w.speed = rand(0.55, 0.95);
        w.kind = pick(KINDS);
        dress(w);
      }
      a.update(dt, t);
    });
    burst.update(dt);
  }

  function resize(w: number, h: number) {
    const aspect = w / h;
    camera.aspect = aspect;
    const halfH = VIEW_H / 2;
    const dist = halfH / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, halfH - 0.06, dist);
    camera.lookAt(0, halfH - 0.06, 0);
    camera.updateProjectionMatrix();
    halfW = halfH * aspect;
    populate(clamp(Math.round(w / 230), 3, 8));
  }

  function theme(p: Palette) {
    pal = p;
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    rim.color.setHex(p.accent);
    rim.intensity = pal.dark ? 1.2 : 0.4;
  }
  theme(pal);

  return {
    scene,
    camera,
    update,
    resize,
    theme,
    pointer(ndc, inside) {
      const w = inside ? walkerAt(ndc) : null;
      if (w !== hovered) {
        if (hovered) hovered.stopped = 0.5;
        hovered = w;
        el.style.cursor = w ? 'pointer' : '';
      }
    },
    tap(ndc) {
      const w = walkerAt(ndc);
      if (!w) return;
      w.agent.hop();
      w.agent.root.getWorldPosition(tmp);
      tmp.y += 1.5;
      burst.fire(tmp, ROLE_LIST, 36, 2);
    },
  };
}
