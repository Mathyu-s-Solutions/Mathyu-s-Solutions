// The "agent": a small chibi robot modelled from primitives and animated
// procedurally (no skeleton, no model file). Every agent shares the same
// geometry and base materials, so a crew of ten costs about as much as one.
//
// Local space: the agent stands on y = 0 facing +z, ~1.55 units tall.
// Its right hand is on the -x side.

import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { blobShadow, clamp, damp, dampAngle, rand } from './kit';
import type { Palette } from './palette';

export const ROLE = {
  mint: 0x63f3a0,
  blue: 0x8ab8ff,
  amber: 0xf2c55c,
  coral: 0xf0776a,
  violet: 0xb59cff,
} as const;
export type RoleName = keyof typeof ROLE;
export const ROLE_LIST = Object.values(ROLE);

export type Pose = 'idle' | 'walk' | 'carry' | 'type' | 'wave' | 'cheer' | 'think' | 'point' | 'hold';

// ------------------------------------------------------- shared assets -----
let geo: ReturnType<typeof makeGeometries> | null = null;
function geometries() {
  return (geo ??= makeGeometries());
}
function makeGeometries() {
  return {
    torso: new RoundedBoxGeometry(0.52, 0.46, 0.4, 3, 0.13),
    panel: new RoundedBoxGeometry(0.26, 0.15, 0.03, 2, 0.012),
    led: new SphereGeometry(0.032, 12, 8),
    head: new RoundedBoxGeometry(0.7, 0.54, 0.56, 4, 0.18),
    visor: new RoundedBoxGeometry(0.56, 0.33, 0.06, 3, 0.05),
    eye: new RoundedBoxGeometry(0.085, 0.13, 0.025, 2, 0.04),
    cheek: new SphereGeometry(0.03, 10, 6),
    ear: new CylinderGeometry(0.09, 0.09, 0.08, 20),
    stalk: new CylinderGeometry(0.014, 0.014, 0.17, 6),
    tip: new SphereGeometry(0.05, 14, 10),
    arm: new CapsuleGeometry(0.068, 0.17, 4, 10),
    hand: new SphereGeometry(0.08, 14, 10),
    leg: new CapsuleGeometry(0.075, 0.1, 4, 10),
    foot: new RoundedBoxGeometry(0.18, 0.09, 0.25, 2, 0.04),
    hit: new BoxGeometry(0.95, 1.6, 0.85),
  };
}

const base = {
  body: new MeshStandardMaterial({ color: 0xeef1f4, roughness: 0.38, metalness: 0.05 }),
  limb: new MeshStandardMaterial({ color: 0x2b333b, roughness: 0.55, metalness: 0.15 }),
  visor: new MeshStandardMaterial({ color: 0x0a0e12, roughness: 0.15, metalness: 0.5 }),
  eye: new MeshBasicMaterial({ color: 0x63f3a0 }),
  cheek: new MeshBasicMaterial({ color: 0xf0776a, transparent: true, opacity: 0.55 }),
  hit: new MeshBasicMaterial({ visible: false }),
};

const roleMats = new Map<number, { solid: MeshStandardMaterial; glow: MeshBasicMaterial }>();
export function roleMaterial(color: number) {
  let m = roleMats.get(color);
  if (!m) {
    m = {
      solid: new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.08 }),
      glow: new MeshBasicMaterial({ color }),
    };
    roleMats.set(color, m);
  }
  return m;
}

/** Recolour every agent at once when the site theme flips. */
export function themeAgents(p: Palette) {
  base.body.color.setHex(p.body);
  base.limb.color.setHex(p.limb);
  base.visor.color.setHex(p.visor);
}

export const agentMaterials = base;

// --------------------------------------------------------------- agent -----
export class Agent {
  readonly root = new Group();
  readonly hit: Mesh;
  /** Child of the body, between the hands — parent carried objects here. */
  readonly carryAnchor = new Group();
  /** Child of the right hand — parent held props here. */
  readonly handAnchor = new Group();
  /** Top of the head — hats go here. */
  readonly hatAnchor = new Group();
  readonly color: number;

  pose: Pose = 'idle';
  /** World units per second; drives the stride. Set by whoever moves the agent. */
  moveSpeed = 0;
  /** Target yaw; the body turns toward it smoothly. */
  heading = 0;
  /** World-space point the head should track (null = look ahead). */
  look: Vector3 | null = null;

  private bob = new Group();
  private headPivot = new Group();
  private armL = new Group();
  private armR = new Group();
  private legL = new Group();
  private legR = new Group();
  private eyes: Mesh[] = [];
  private tip: Mesh;
  private shadow: Mesh;

  private phase = rand(0, 6);
  private stride = 0;
  private blinkT = rand(1, 4);
  private blinkLeft = 0;
  private happyT = 0;
  private hopT = -1;
  private overrideT = 0;
  private overridePose: Pose = 'idle';
  private seed = rand(0, 100);
  private tmp = new Vector3();
  private headX = 0;
  private headY = 0;

  constructor(color: number, scale = 1) {
    const g = geometries();
    const role = roleMaterial(color);
    this.color = color;

    this.root.add(this.bob);
    this.shadow = blobShadow(0.95);
    this.root.add(this.shadow);

    // torso
    const torso = new Mesh(g.torso, base.body);
    torso.position.y = 0.57;
    const panel = new Mesh(g.panel, base.visor);
    panel.position.set(0, 0.58, 0.2);
    const led = new Mesh(g.led, role.glow);
    led.position.set(0.06, 0.585, 0.218);
    const led2 = new Mesh(g.led, base.eye);
    led2.position.set(-0.04, 0.585, 0.218);
    led2.scale.setScalar(0.7);
    this.bob.add(torso, panel, led, led2);

    // head
    this.headPivot.position.y = 0.8;
    this.bob.add(this.headPivot);
    const head = new Mesh(g.head, base.body);
    head.position.y = 0.29;
    const visor = new Mesh(g.visor, base.visor);
    visor.position.set(0, 0.28, 0.265);
    this.headPivot.add(head, visor);
    for (const sx of [-1, 1]) {
      const eye = new Mesh(g.eye, base.eye);
      eye.position.set(sx * 0.125, 0.29, 0.3);
      this.eyes.push(eye);
      const cheek = new Mesh(g.cheek, base.cheek);
      cheek.position.set(sx * 0.2, 0.19, 0.296);
      cheek.scale.set(1.3, 0.7, 0.3);
      const ear = new Mesh(g.ear, role.solid);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(sx * 0.37, 0.28, 0);
      this.headPivot.add(eye, cheek, ear);
    }
    const stalk = new Mesh(g.stalk, base.limb);
    stalk.position.y = 0.63;
    this.tip = new Mesh(g.tip, role.glow);
    this.tip.position.y = 0.73;
    this.hatAnchor.position.y = 0.56;
    this.headPivot.add(stalk, this.tip, this.hatAnchor);

    // arms
    for (const [pivot, sx] of [[this.armL, 1], [this.armR, -1]] as const) {
      pivot.position.set(sx * 0.33, 0.74, 0);
      const arm = new Mesh(g.arm, base.body);
      arm.position.y = -0.13;
      const hand = new Mesh(g.hand, role.solid);
      hand.position.y = -0.29;
      pivot.add(arm, hand);
      this.bob.add(pivot);
    }
    this.handAnchor.position.set(0, -0.33, 0.04);
    this.armR.add(this.handAnchor);
    this.carryAnchor.position.set(0, 0.68, 0.4);
    this.bob.add(this.carryAnchor);

    // legs
    for (const [pivot, sx] of [[this.legL, 1], [this.legR, -1]] as const) {
      pivot.position.set(sx * 0.13, 0.32, 0);
      const leg = new Mesh(g.leg, base.limb);
      leg.position.y = -0.11;
      const foot = new Mesh(g.foot, role.solid);
      foot.position.set(0, -0.27, 0.03);
      pivot.add(leg, foot);
      this.bob.add(pivot);
    }

    this.hit = new Mesh(g.hit, base.hit);
    this.hit.position.y = 0.78;
    this.hit.userData.agent = this;
    this.root.add(this.hit);

    this.root.scale.setScalar(scale);
  }

  /** Play a pose for a while, then fall back to `pose`. */
  emote(pose: Pose, seconds: number) {
    this.overridePose = pose;
    this.overrideT = seconds;
  }

  /** Happy hop with a full spin. */
  hop() {
    if (this.hopT < 0) this.hopT = 0;
    this.smile(1.6);
  }

  smile(seconds: number) {
    this.happyT = Math.max(this.happyT, seconds);
  }

  get busy() {
    return this.hopT >= 0 || this.overrideT > 0;
  }

  /** Step toward a point on the ground. Returns true once there. */
  walkTo(x: number, z: number, speed: number, dt: number): boolean {
    const p = this.root.position;
    const dx = x - p.x;
    const dz = z - p.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.02) {
      this.moveSpeed = 0;
      return true;
    }
    this.heading = Math.atan2(dx, dz);
    const step = Math.min(d, speed * dt);
    p.x += (dx / d) * step;
    p.z += (dz / d) * step;
    this.moveSpeed = speed;
    return false;
  }

  /** Attach an object to the carry anchor (or clear it). */
  carry(obj: Object3D | null) {
    this.carryAnchor.clear();
    if (obj) this.carryAnchor.add(obj);
  }

  hold(obj: Object3D | null) {
    this.handAnchor.clear();
    if (obj) this.handAnchor.add(obj);
  }

  wear(obj: Object3D | null) {
    this.hatAnchor.clear();
    if (obj) this.hatAnchor.add(obj);
  }

  update(dt: number, t: number) {
    if (this.overrideT > 0) this.overrideT -= dt;
    const pose = this.overrideT > 0 ? this.overridePose : this.pose;

    this.root.rotation.y = dampAngle(this.root.rotation.y, this.heading, 9, dt);

    // stride: the walk cycle fades in/out with speed, so stopping looks natural
    const moving = this.moveSpeed > 0.03;
    this.stride = damp(this.stride, moving ? Math.min(1, 0.45 + this.moveSpeed * 0.6) : 0, 10, dt);
    this.phase += dt * (moving ? 3.2 + this.moveSpeed * 5.2 : 0);
    const s = Math.sin(this.phase);
    const legA = 0.62 * this.stride;

    // pose targets (radians). Forward = negative x; outward = +z on the left arm.
    let aLx = s * 0.55 * this.stride;
    let aRx = -s * 0.55 * this.stride;
    let aLz = 0.1 + Math.sin(t * 1.7 + this.seed) * 0.03;
    let aRz = -0.1 - Math.sin(t * 1.7 + this.seed) * 0.03;
    let hx = 0;
    let hy = 0;
    let lift = 0;

    switch (pose) {
      case 'carry':
        aLx = aRx = -1.25;
        aLz = -0.16;
        aRz = 0.16;
        break;
      case 'type': {
        const k = Math.sin(t * 19 + this.seed);
        aLx = -1.15 + k * 0.09;
        aRx = -1.15 - k * 0.09;
        aLz = -0.14;
        aRz = 0.14;
        hx = 0.2 + Math.sin(t * 2.3 + this.seed) * 0.04;
        lift = Math.abs(k) * 0.008;
        break;
      }
      case 'wave':
        aRx = -0.15;
        aRz = -2.55 + Math.sin(t * 11) * 0.38;
        hy = Math.sin(t * 3) * 0.08;
        break;
      case 'cheer': {
        const k = Math.sin(t * 9 + this.seed);
        aLz = 2.65 + k * 0.18;
        aRz = -2.65 - k * 0.18;
        aLx = aRx = -0.2;
        lift = Math.max(0, k) * 0.07;
        break;
      }
      case 'think':
        aRx = -2.05;
        aRz = 0.55;
        hx = -0.14;
        hy = Math.sin(t * 0.8 + this.seed) * 0.25;
        break;
      case 'point':
        aRx = -1.5;
        aRz = -0.3 + Math.sin(t * 2) * 0.05;
        break;
      case 'hold':
        aRx = -0.95;
        aRz = 0.1;
        break;
      default:
        break;
    }

    const lam = 12;
    this.armL.rotation.x = damp(this.armL.rotation.x, aLx, lam, dt);
    this.armR.rotation.x = damp(this.armR.rotation.x, aRx, lam, dt);
    this.armL.rotation.z = damp(this.armL.rotation.z, aLz, lam, dt);
    this.armR.rotation.z = damp(this.armR.rotation.z, aRz, lam, dt);
    this.legL.rotation.x = -s * legA;
    this.legR.rotation.x = s * legA;

    // keep the planted foot on the ground: hips dip at the stride extremes
    const dip = -0.3 * (1 - Math.cos(legA * s));
    const breathe = Math.sin(t * 2.2 + this.seed) * 0.006;
    let hop = 0;
    let spin = 0;
    if (this.hopT >= 0) {
      this.hopT += dt / 0.75;
      const u = Math.min(1, this.hopT);
      hop = Math.sin(Math.PI * u) * 0.55;
      spin = (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2) * Math.PI * 2;
      if (this.hopT >= 1) this.hopT = -1;
    }
    this.bob.position.y = dip + breathe + lift + hop;
    this.bob.rotation.y = spin;
    this.bob.rotation.x = damp(this.bob.rotation.x, 0.07 * this.stride, 8, dt);
    this.bob.rotation.z = Math.sin(this.phase) * 0.035 * this.stride;
    const sh = 1 - hop * 0.8;
    this.shadow.scale.set(0.95 * sh, 1, 0.95 * sh);

    // head tracking
    let ty = hy;
    let tx = hx;
    if (this.look && pose !== 'type') {
      this.root.updateWorldMatrix(true, false);
      const lp = this.root.worldToLocal(this.tmp.copy(this.look));
      const dy = lp.y - 1.1;
      const yaw = Math.atan2(lp.x, lp.z);
      if (Math.abs(yaw) < 1.7) {
        ty = clamp(yaw, -0.95, 0.95);
        tx = clamp(-Math.atan2(dy, Math.hypot(lp.x, lp.z)), -0.5, 0.4);
      }
    }
    this.headY = damp(this.headY, ty, 7, dt);
    this.headX = damp(this.headX, tx, 7, dt);
    this.headPivot.rotation.set(this.headX, this.headY, Math.sin(t * 1.3 + this.seed) * 0.03);

    // face: blink, happy squint, antenna pulse
    if (this.happyT > 0) this.happyT -= dt;
    this.blinkT -= dt;
    if (this.blinkT <= 0) {
      this.blinkLeft = 0.12;
      this.blinkT = rand(1.8, 4.8);
    }
    if (this.blinkLeft > 0) this.blinkLeft -= dt;
    const eyeY = this.blinkLeft > 0 ? 0.12 : this.happyT > 0 ? 0.36 : 1;
    for (const e of this.eyes) {
      e.scale.y = damp(e.scale.y, eyeY, 30, dt);
      e.position.y = 0.29 + (this.happyT > 0 ? 0.015 : 0);
    }
    this.tip.scale.setScalar(1 + Math.sin(t * 4 + this.seed) * 0.18);
  }
}

// ---------------------------------------------------------------- props ----
// Hand-held / carried / worn bits, built from primitives with the same style.

const propGeo = {
  box: new RoundedBoxGeometry(0.36, 0.36, 0.36, 3, 0.06),
  tablet: new RoundedBoxGeometry(0.24, 0.32, 0.025, 2, 0.02),
  screen: new BoxGeometry(0.2, 0.26, 0.004),
  balloon: new SphereGeometry(0.22, 20, 16),
  string: new CylinderGeometry(0.005, 0.005, 0.72, 4),
  hatDome: new SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  hatBrim: new CylinderGeometry(0.38, 0.38, 0.03, 28),
  coin: new CylinderGeometry(0.17, 0.17, 0.04, 28),
  cupBody: new CylinderGeometry(0.13, 0.08, 0.2, 20),
  cupBase: new CylinderGeometry(0.1, 0.12, 0.06, 20),
  gearCore: new CylinderGeometry(0.13, 0.13, 0.07, 20),
  gearTooth: new BoxGeometry(0.07, 0.07, 0.07),
  bulb: new SphereGeometry(0.12, 18, 14),
  bulbBase: new CylinderGeometry(0.06, 0.06, 0.08, 14),
  envelope: new BoxGeometry(0.34, 0.22, 0.03),
  flap: new CylinderGeometry(0.2, 0.2, 0.012, 3),
  heart: new SphereGeometry(0.1, 14, 10),
  heartTip: new CylinderGeometry(0.14, 0.0, 0.2, 4),
  bag: new RoundedBoxGeometry(0.22, 0.26, 0.1, 2, 0.03),
  bagHandle: new TorusGeometry(0.065, 0.013, 6, 16, Math.PI),
};

export function propBag(color: number = ROLE.coral): Group {
  const g = new Group();
  const bag = new Mesh(propGeo.bag, roleMaterial(color).solid);
  const handle = new Mesh(propGeo.bagHandle, base.limb);
  handle.position.y = 0.13;
  g.add(bag, handle);
  g.position.y = -0.12;
  return g;
}

export function propBox(material: MeshStandardMaterial | MeshBasicMaterial): Mesh {
  return new Mesh(propGeo.box, material);
}

export function propTablet(screenColor: number): Group {
  const g = new Group();
  const body = new Mesh(propGeo.tablet, base.limb);
  const screen = new Mesh(propGeo.screen, roleMaterial(screenColor).glow);
  screen.position.z = 0.014;
  g.add(body, screen);
  g.rotation.x = -0.9;
  g.position.set(0, -0.02, 0.1);
  return g;
}

export function propBalloon(color: number): Group {
  const g = new Group();
  const b = new Mesh(propGeo.balloon, roleMaterial(color).solid);
  b.scale.y = 1.15;
  b.position.y = 0.95;
  const s = new Mesh(propGeo.string, base.limb);
  s.position.y = 0.38;
  g.add(b, s);
  // the 'hold' pose tips the forearm forward; keep the string upright
  g.rotation.x = 0.95;
  return g;
}

export function propHardHat(): Group {
  const g = new Group();
  const mat = roleMaterial(ROLE.amber).solid;
  const dome = new Mesh(propGeo.hatDome, mat);
  dome.position.y = -0.06;
  const brim = new Mesh(propGeo.hatBrim, mat);
  brim.position.y = -0.06;
  g.add(dome, brim);
  return g;
}

export function propCoin(): Mesh {
  const m = new Mesh(propGeo.coin, roleMaterial(ROLE.amber).solid);
  m.rotation.x = Math.PI / 2;
  m.position.y = -0.05;
  return m;
}

export function propTrophy(): Group {
  const g = new Group();
  const mat = roleMaterial(ROLE.amber).solid;
  const cup = new Mesh(propGeo.cupBody, mat);
  cup.position.y = 0.1;
  const baseM = new Mesh(propGeo.cupBase, base.limb);
  baseM.position.y = -0.03;
  g.add(cup, baseM);
  g.position.y = -0.02;
  return g;
}

export function propGear(color: number = ROLE.blue): Group {
  const g = new Group();
  const mat = roleMaterial(color).solid;
  const core = new Mesh(propGeo.gearCore, mat);
  core.rotation.x = Math.PI / 2;
  g.add(core);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tooth = new Mesh(propGeo.gearTooth, mat);
    tooth.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0);
    tooth.rotation.z = a;
    g.add(tooth);
  }
  g.userData.spin = true;
  g.position.y = -0.05;
  return g;
}

export function propBulb(): Group {
  const g = new Group();
  const bulb = new Mesh(propGeo.bulb, roleMaterial(ROLE.amber).glow);
  bulb.position.y = 0.1;
  const b = new Mesh(propGeo.bulbBase, base.limb);
  b.position.y = -0.02;
  g.add(bulb, b);
  return g;
}

export function propEnvelope(): Group {
  const g = new Group();
  const env = new Mesh(propGeo.envelope, base.body);
  const flap = new Mesh(propGeo.flap, roleMaterial(ROLE.coral).solid);
  flap.rotation.set(Math.PI / 2, 0, Math.PI);
  flap.scale.set(0.85, 1, 0.5);
  flap.position.set(0, 0.04, 0.018);
  g.add(env, flap);
  g.position.y = -0.04;
  return g;
}

export function propHeart(): Group {
  const g = new Group();
  const mat = roleMaterial(ROLE.coral).solid;
  for (const sx of [-1, 1]) {
    const lobe = new Mesh(propGeo.heart, mat);
    lobe.position.set(sx * 0.07, 0.05, 0);
    g.add(lobe);
  }
  const tip = new Mesh(propGeo.heartTip, mat);
  tip.rotation.set(Math.PI, Math.PI / 4, 0);
  tip.position.y = -0.07;
  tip.scale.set(1, 1, 0.55);
  g.add(tip);
  g.position.y = -0.04;
  return g;
}
