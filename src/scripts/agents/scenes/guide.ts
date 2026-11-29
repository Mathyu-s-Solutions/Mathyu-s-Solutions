// Guide — a little agent that keeps you company while you scroll. It lives in
// the bottom-right corner, walks while the page moves (faster when you scroll
// faster, turning round when you scroll back up), stops and watches the cursor
// when you stop, and swaps the prop in its hand for each section. It is a
// button: clicking it opens the contact modal (wired by SiteBehavior).

import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  type Object3D,
} from 'three';
import gsap from 'gsap';
import {
  Agent,
  ROLE,
  propBag,
  propBulb,
  propCoin,
  propEnvelope,
  propGear,
  propHeart,
  propTrophy,
} from '../robot';
import { canvasTexture, clamp, damp, pick, rand } from '../kit';
import { currentAudience, type Palette } from '../palette';
import type { Stage, StageCtx } from '../view';

type Gear = { hold?: () => Object3D; wear?: () => Object3D; pose?: 'hold' | 'idle' };

// What the guide says when you reach each section — plain words for people who
// aren't technical. Shown once per section, business audience only (the
// technical audience just gets the contact nudge).
const TIPS: Record<'es' | 'en', Record<string, string>> = {
  es: {
    demo: '¡Elige tu negocio y mira! ✨',
    services: 'Esto hacemos por ti 👇',
    cases: 'Negocios reales, ya en línea 🚀',
    testi: 'Clientes felices 💬',
    pricing: 'Precios claros, sin sorpresas 🙌',
    faq: '¿Dudas? Aquí las resolvemos',
    contact: '¡Escríbenos, respondemos rápido! 👋',
  },
  en: {
    demo: 'Pick your business and watch! ✨',
    services: 'Here is what we do for you 👇',
    cases: 'Real businesses, already online 🚀',
    testi: 'Happy clients 💬',
    pricing: 'Clear prices, no surprises 🙌',
    faq: 'Questions? Answers right here',
    contact: 'Write to us, we reply fast! 👋',
  },
};

const SECTION_GEAR: Record<string, Gear> = {
  demo: { hold: () => propBag(ROLE.coral), pose: 'hold' },
  services: { hold: () => propGear(ROLE.blue), pose: 'hold' },
  cases: { hold: propTrophy, pose: 'hold' },
  testi: { hold: propHeart, pose: 'hold' },
  pricing: { hold: propCoin, pose: 'hold' },
  faq: { hold: propBulb, pose: 'hold' },
  contact: { hold: propEnvelope, pose: 'hold' },
};

export function guideStage(ctx: StageCtx): Stage {
  const { el, lang } = ctx;
  const button = el.closest<HTMLElement>('.agent-guide');
  const bubbleEl = button?.querySelector<HTMLElement>('.agent-guide-bubble') ?? null;
  const ctaText = bubbleEl?.textContent ?? '';
  const saidIn = new Set<string>();
  let pendingTip = '';
  let pal = ctx.palette;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 0.8, 0.1, 50);
  camera.position.set(0, 1.05, 6.2);
  camera.lookAt(0, 0.78, 0);
  const hemi = new HemisphereLight(pal.hemiSky, pal.hemiGround, 1.8);
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(2, 5, 6);
  const rim = new DirectionalLight(pal.accent, 1.4);
  rim.position.set(-3, 3, -4);
  scene.add(hemi, sun, rim);

  // a short "treadmill" of floor tiles that slides under the feet
  const floorTex = canvasTexture(
    128,
    32,
    (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,1)';
      c.fillRect(8, 12, 44, 8);
      c.fillRect(72, 12, 44, 8);
    },
    true,
  );
  floorTex.repeat.set(3, 1);
  const fade = canvasTexture(128, 8, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#000');
    g.addColorStop(0.3, '#fff');
    g.addColorStop(0.7, '#fff');
    g.addColorStop(1, '#000');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const floorMat = new MeshBasicMaterial({
    map: floorTex,
    alphaMap: fade,
    color: pal.accent,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const floor = new Mesh(new PlaneGeometry(3.2, 0.36), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.003, 0.05);
  scene.add(floor);

  const agent = new Agent(ROLE.mint);
  scene.add(agent.root);
  const look = new Vector3(0, 1, 3);

  // ------------------------------------------------------------ sections ---
  let section = 'top';
  let gearProp: Object3D | null = null;
  function equip(id: string) {
    if (id === section) return;
    section = id;
    agent.hold(null);
    agent.wear(null);
    gearProp = null;
    const g = SECTION_GEAR[id];
    if (!g) return;
    const obj = g.hold ? g.hold() : g.wear ? g.wear() : null;
    if (!obj) return;
    if (g.hold) agent.hold(obj);
    else agent.wear(obj);
    gearProp = obj;
    gsap.from(obj.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.55, ease: 'back.out(2.4)' });
  }
  function tipFor(id: string) {
    if (saidIn.has(id)) return '';
    if (id !== 'contact' && currentAudience() !== 'biz') return '';
    return TIPS[lang][id] ?? '';
  }
  function onSection(id: string) {
    equip(id);
    const tip = tipFor(id);
    if (!tip) return;
    saidIn.add(id);
    if (shown) say(3200, tip);
    else pendingTip = tip;
  }
  const ids = ['top', 'demo', 'services', 'process', 'cases', 'testi', 'pricing', 'faq', 'contact'];
  const sectionIO = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) onSection(e.target.id);
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  ids.forEach((id) => {
    const s = document.getElementById(id);
    if (s) sectionIO.observe(s);
  });

  // ---------------------------------------------------------- visibility ---
  let tailVisible = false;
  const tail = document.querySelector('.parade') ?? document.querySelector('footer');
  if (tail) {
    new IntersectionObserver(([e]) => {
      tailVisible = e.isIntersecting;
    }).observe(tail);
  }
  const modal = document.getElementById('ms-modal');
  let shown = false;
  let sayTimer = 0;
  let restoreTimer = 0;
  function say(ms: number, text = ctaText) {
    if (!button) return;
    if (bubbleEl) bubbleEl.textContent = text;
    button.classList.add('say');
    window.clearTimeout(sayTimer);
    window.clearTimeout(restoreTimer);
    sayTimer = window.setTimeout(() => {
      button.classList.remove('say');
      // back to "¿Hablamos?" for hover, once the bubble has faded out
      restoreTimer = window.setTimeout(() => {
        if (bubbleEl) bubbleEl.textContent = ctaText;
      }, 450);
    }, ms);
  }
  let greeted = false;
  function setShown(on: boolean) {
    if (on === shown || !button) return;
    shown = on;
    button.classList.toggle('is-shown', on);
    if (on) {
      agent.hop();
      if (pendingTip) {
        say(3400, pendingTip);
        pendingTip = '';
        greeted = true;
      } else if (!greeted) {
        greeted = true;
        say(3200);
      }
    }
  }
  button?.classList.add('is-ready');

  // ----------------------------------------------------------------- loop --
  let lastY = window.scrollY;
  let vel = 0;
  let still = 0;
  let emoteIn = rand(6, 9);

  function update(dt: number, t: number) {
    const y = window.scrollY;
    const raw = dt > 0 ? (y - lastY) / dt : 0;
    lastY = y;
    vel = damp(vel, raw, 6, dt);

    // steps aside during the process scrolly, where the lead agent is the star
    setShown(y > window.innerHeight * 0.55 && section !== 'process' && !tailVisible && !modal?.classList.contains('open'));

    const speed = Math.abs(vel);
    const g = SECTION_GEAR[section];
    if (speed > 50) {
      still = 0;
      agent.moveSpeed = clamp(speed / 650, 0.45, 2.4);
      agent.heading = vel > 0 ? 1.2 : -1.2;
      agent.pose = g?.pose === 'hold' ? 'hold' : 'walk';
      agent.look = null;
      floorTex.offset.x += (vel > 0 ? 1 : -1) * agent.moveSpeed * dt * 0.55;
      emoteIn = rand(6, 10);
    } else {
      still += dt;
      agent.moveSpeed = 0;
      if (still > 0.3) agent.heading = 0;
      agent.pose = section === 'contact' ? 'wave' : g?.pose === 'hold' ? 'hold' : 'idle';
      agent.look = still > 0.3 ? look : null;
      emoteIn -= dt;
      if (emoteIn <= 0 && shown) {
        emoteIn = rand(7, 12);
        const e = pick(['wave', 'think', 'hop', 'cheer'] as const);
        if (e === 'hop') agent.hop();
        else agent.emote(e, 1.6);
      }
    }
    floorMat.opacity = damp(floorMat.opacity, speed > 50 ? 0.6 : 0.25, 4, dt);
    if (gearProp?.userData.spin) gearProp.rotation.z += dt * 3;
    agent.update(dt, t);
  }

  function theme(p: Palette) {
    pal = p;
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    rim.color.setHex(p.accent);
    floorMat.color.setHex(p.accent);
  }

  return {
    scene,
    camera,
    update,
    theme,
    pointer(ndc) {
      // the canvas sits in a corner, so the cursor is usually up and to the left
      look.set(clamp(ndc.x * 0.9, -6, 6), clamp(0.9 + ndc.y * 0.9, -2, 6), 2.6);
    },
  };
}
