// Entry point of the lazily loaded 3D layer. Each `[data-agents="…"]`
// element gets its scene when it comes near the viewport; elements hidden by
// CSS (reduced motion, small screens) are skipped entirely.

import { mountView, type Stage, type StageCtx } from './view';
import { heroStage } from './scenes/hero';
import { processStage } from './scenes/process';
import { guideStage } from './scenes/guide';
import { paradeStage } from './scenes/parade';
import { shopStage } from './scenes/shop';

const BUILDERS: Record<string, (ctx: StageCtx) => Stage> = {
  hero: heroStage,
  process: processStage,
  guide: guideStage,
  parade: paradeStage,
  shop: shopStage,
};

function isRendered(el: HTMLElement) {
  return el.getClientRects().length > 0;
}

function mount(el: HTMLElement) {
  if (el.dataset.mounted) return;
  const kind = el.dataset.agents ?? '';
  const build = BUILDERS[kind];
  if (!build || !isRendered(el)) return;
  el.dataset.mounted = '1';
  // the guide decides when to slide in from inside update(), even while parked off-screen
  const view = mountView(el, build, kind === 'guide' ? { maxDpr: 2, alwaysUpdate: true } : {});
  if (!view) document.documentElement.classList.add('no-webgl');
}

export function boot() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-agents]'));
  const near = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        near.unobserve(e.target);
        mount(e.target as HTMLElement);
      }
    },
    { rootMargin: '500px 0px' },
  );
  for (const el of els) {
    // the guide is position:fixed and parked off-screen until needed
    if (el.dataset.agents === 'guide') mount(el);
    else near.observe(el);
  }
}
