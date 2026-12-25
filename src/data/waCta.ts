/**
 * MAT-121: ONE map for every WhatsApp link on the site (MAT-97 + MAT-107 + MAT-109 + MAT-114).
 * Key = `<route>#<slot>`. Slots: hero | final | contact-row | contact-form.
 *   Same page can have several links: same message, different data-cta (e.g. /es/desarrollo-web/#hero and #final).
 * - `msg`   = prefilled message approved by the CMO (MAT-16/97, 112, 118). Plain text; waAttrs() encodes it
 *             with encodeURIComponent (byte-identical to the approved hrefs).
 * - `label` = only on links where the approved change is "one single button" in the block
 *             (MAT-97 blog posts, MAT-107 /es/blog/ and service final block). Without `label` the component
 *             keeps today's buttons and only swaps the <a> attributes.
 * - A route/slot not in the map gets today's link exactly (no data-cta), so nothing breaks.
 * Usage in a component:  <a class="btn btn-secondary" {...waAttrs(Astro.url.pathname, 'hero')} target="_blank" rel="noopener">…</a>
 */
export const WA_BASE = 'https://wa.me/51994283802';

export type WaSlot = 'hero' | 'final' | 'contact-row' | 'contact-form';
export type WaCta = { id: string; location: string; msg: string; label?: string };

// Approved messages, reused so one keyword always arrives with the same text.
const M = {
  tienda: 'TIENDA - Quiero saber cuánto costaría mi tienda online',
  pagos: 'PAGOS - Quiero cobrar con Yape, Plin y tarjeta en mi tienda',
  mvp: 'MVP',
  ia: 'IA - Quiero un chatbot de WhatsApp para mi negocio',
  proyectoHome: 'PROYECTO - Quiero contarles mi proyecto y recibir una cotización',
  projectHome: 'PROJECT - I want to tell you about my project and get a quote',
} as const;

export const WA_CTA: Record<string, WaCta> = {
  // ── Home: Contact section (MAT-109 / MAT-112) ─────────────────────────────
  '/es/#contact-row': { id: 'home-es-contact-wa-row', location: 'home-contact', msg: M.proyectoHome },
  '/es/#contact-form': { id: 'home-es-form-wa', location: 'home-contact-form', msg: M.proyectoHome },
  '/en/#contact-row': { id: 'home-en-contact-wa-row', location: 'home-contact', msg: M.projectHome },
  '/en/#contact-form': { id: 'home-en-form-wa', location: 'home-contact-form', msg: M.projectHome },

  // ── ES services: hero (MAT-109) + final block (MAT-107, new single button) ─
  '/es/desarrollo-web/#hero': { id: 'svc-hero-wa-tienda', location: 'svc-hero', msg: M.tienda },
  '/es/desarrollo-web/#final': { id: 'svc-wa-tienda', location: 'svc-cta', msg: M.tienda, label: 'Escribir TIENDA por WhatsApp' },
  '/es/desarrollo-de-apps/#hero': { id: 'svc-hero-wa-mvp', location: 'svc-hero', msg: M.mvp },
  '/es/desarrollo-de-apps/#final': { id: 'svc-wa-mvp', location: 'svc-cta', msg: M.mvp, label: 'Escribir MVP por WhatsApp' },
  '/es/software-con-ia/#hero': { id: 'svc-hero-wa-ia', location: 'svc-hero', msg: M.ia },
  '/es/software-con-ia/#final': { id: 'svc-wa-ia', location: 'svc-cta', msg: M.ia, label: 'Escribir IA por WhatsApp' },
  '/es/cloud-y-devops/#hero': { id: 'svc-hero-wa-cloud', location: 'svc-hero', msg: 'CLOUD - Quiero mejorar mi infraestructura en la nube' },

  // ── ES blog: index (MAT-107) + published posts (MAT-97), single button ────
  '/es/blog/#final': { id: 'blog-index-wa-tienda', location: 'blog-index-cta', msg: M.tienda, label: 'Escribir TIENDA por WhatsApp' },
  '/es/blog/como-crear-una-tienda-online-en-peru/#final': { id: 'blog-wa-crear-tienda', location: 'blog-cta', msg: M.tienda, label: 'Escribir TIENDA por WhatsApp' },
  '/es/blog/cuanto-cuesta-una-pagina-web-en-peru/#final': { id: 'blog-wa-pagina-web', location: 'blog-cta', msg: M.tienda, label: 'Escribir TIENDA por WhatsApp' },
  '/es/blog/pasarelas-de-pago-en-peru-cual-elegir/#final': { id: 'blog-wa-pasarelas', location: 'blog-cta', msg: M.pagos, label: 'Escribir PAGOS por WhatsApp' },
  '/es/blog/cuanto-cuesta-hacer-una-app-en-peru/#final': { id: 'blog-wa-app', location: 'blog-cta', msg: M.mvp, label: 'Escribir MVP por WhatsApp' },
  '/es/blog/chatbot-whatsapp-para-empresas-peru/#final': { id: 'blog-wa-ia', location: 'blog-cta', msg: M.ia, label: 'Escribir IA por WhatsApp' },
  // MAT-33: posts published in PR #5 (MAT-16, MAT-80, MAT-85)
  '/es/blog/cuanto-cuesta-tienda-online-peru/#final': { id: 'blog-wa-costo-tienda', location: 'blog-cta', msg: M.tienda, label: 'Escribir TIENDA por WhatsApp' },
  '/es/blog/aceptar-yape-plin-tarjeta-tienda-online/#final': { id: 'blog-wa-yape-plin', location: 'blog-cta', msg: M.pagos, label: 'Escribir PAGOS por WhatsApp' },
  '/es/blog/senales-tienda-online-a-medida/#final': { id: 'blog-wa-senales-medida', location: 'blog-cta', msg: M.tienda, label: 'Escribir TIENDA por WhatsApp' },
  '/es/blog/cuanto-cuesta-mvp-app-startup-peru/#final': { id: 'blog-wa-mvp', location: 'blog-cta', msg: M.mvp, label: 'Escribir MVP por WhatsApp' },

  // ── ES cases: final block (MAT-114 / MAT-118) ────────────────────────────
  '/es/casos/#final': { id: 'cases-index-wa', location: 'cases-index-cta', msg: 'PROYECTO - Vi sus casos y quiero cotizar mi proyecto' },
  '/es/casos/twenty/#final': { id: 'case-wa-twenty', location: 'case-cta', msg: 'TIENDA - Vi el caso Twenty y quiero una tienda online así' },
  '/es/casos/ciclo/#final': { id: 'case-wa-ciclo', location: 'case-cta', msg: 'PROYECTO - Vi el caso Ciclo y quiero una web para mi empresa' },
  '/es/casos/calarmi/#final': { id: 'case-wa-calarmi', location: 'case-cta', msg: 'MVP - Vi el caso Calarmi y quiero crear mi app' },
  '/es/casos/mathyus-apis/#final': { id: 'case-wa-mathyus-apis', location: 'case-cta', msg: 'APIS - Vi el caso de las APIs y quiero usarlas en mi tienda' },
  '/es/casos/i-selvatici/#final': { id: 'case-wa-i-selvatici', location: 'case-cta', msg: 'PROYECTO - Vi el caso I Selvatici y quiero una web bilingüe' },
  '/es/casos/parco-dei-colori/#final': { id: 'case-wa-parco-dei-colori', location: 'case-cta', msg: 'PROYECTO - Vi el caso Parco dei Colori y quiero una web con reservas' },

  // ── EN services: hero (MAT-114 / MAT-118) ────────────────────────────────
  '/en/web-development/#hero': { id: 'svc-hero-wa-web-en', location: 'svc-hero', msg: 'PROJECT - I need a website built for my business' },
  '/en/mobile-app-development/#hero': { id: 'svc-hero-wa-apps-en', location: 'svc-hero', msg: 'MVP - I want to build a mobile app' },
  '/en/ai-software-development/#hero': { id: 'svc-hero-wa-ia-en', location: 'svc-hero', msg: 'AI - I want to add AI to my business' },
  '/en/cloud-devops/#hero': { id: 'svc-hero-wa-cloud-en', location: 'svc-hero', msg: 'CLOUD - I want help with my cloud infrastructure' },

  // ── EN blog: final block (MAT-114 / MAT-118) ─────────────────────────────
  '/en/blog/#final': { id: 'blog-index-wa-en', location: 'blog-index-cta', msg: 'PROJECT - I read your blog and I want to talk about a project' },
  '/en/blog/how-much-does-it-cost-to-build-an-app/#final': { id: 'blog-wa-app-en', location: 'blog-cta', msg: 'MVP - I read your app cost guide and I want a quote for my app' },
  '/en/blog/nearshore-software-development-peru/#final': { id: 'blog-wa-nearshore-en', location: 'blog-cta', msg: 'PROJECT - I read your nearshore article and I want to talk about a project' },

  // ── EN case studies: final block (MAT-114 / MAT-118) ─────────────────────
  '/en/case-studies/#final': { id: 'cases-index-wa-en', location: 'cases-index-cta', msg: 'PROJECT - I saw your case studies and I want to talk about my project' },
  '/en/case-studies/twenty/#final': { id: 'case-wa-twenty-en', location: 'case-cta', msg: 'STORE - I saw the Twenty case and I want an online store like it' },
  '/en/case-studies/ciclo/#final': { id: 'case-wa-ciclo-en', location: 'case-cta', msg: 'PROJECT - I saw the Ciclo case and I need a website for my company' },
  '/en/case-studies/calarmi/#final': { id: 'case-wa-calarmi-en', location: 'case-cta', msg: 'MVP - I saw the Calarmi case and I want to build my app' },
  '/en/case-studies/mathyus-apis/#final': { id: 'case-wa-mathyus-apis-en', location: 'case-cta', msg: 'APIS - I saw your APIs case and I want to use them in my store' },
  '/en/case-studies/i-selvatici/#final': { id: 'case-wa-i-selvatici-en', location: 'case-cta', msg: 'PROJECT - I saw the I Selvatici case and I want a bilingual website' },
  '/en/case-studies/parco-dei-colori/#final': { id: 'case-wa-parco-dei-colori-en', location: 'case-cta', msg: 'PROJECT - I saw the Parco dei Colori case and I want a website with bookings' },
};

/** '/es/casos/twenty', '/es/casos/twenty/index.html' → '/es/casos/twenty/' */
export function normPath(pathname: string): string {
  const p = pathname.replace(/index\.html$/, '');
  return p.endsWith('/') ? p : p + '/';
}

/** Map entry for this page + slot, or undefined. */
export function waCta(pathname: string, slot: WaSlot): WaCta | undefined {
  return WA_CTA[`${normPath(pathname)}#${slot}`];
}

/** Attributes for the WhatsApp <a>. Route/slot not in the map → only today's href. */
export function waAttrs(pathname: string, slot: WaSlot): Record<string, string> {
  const c = waCta(pathname, slot);
  if (!c) return { href: WA_BASE };
  return {
    href: `${WA_BASE}?text=${encodeURIComponent(c.msg)}`,
    'data-cta': c.id,
    'data-cta-location': c.location,
  };
}
