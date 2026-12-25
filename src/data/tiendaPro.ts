/**
 * Tienda Pro landing (MAT-66): /es/tienda-online-a-medida/ + /en/custom-online-store/
 *
 * COPY SOURCE: the final texts live in the CMO document `landing-tienda-pro` (task MAT-61).
 * That document was not shared with the web task, so this file holds an interim version built
 * ONLY from facts already approved/published (pricing card, landing tiendas-online, case
 * /es/casos/twenty/, founder wording approved 24/12/2026). To apply the final copy, replace the
 * strings below section by section; the page markup does not need to change.
 *
 * Rules: no invented numbers/testimonials; no Twenty figures beyond /es/casos/twenty/;
 * prices vigentes 24/12/2026, sin IGV. 🔢 = numbers Sales may change (MAT-49).
 */
import type { Lang } from '../i18n/utils';
import { waLink } from './cta';
import { SITE } from './site';

export const TIENDA_PRO_PATH = { es: '/es/tienda-online-a-medida/', en: '/en/custom-online-store/' } as const;

/**
 * The single CTA of the page (hero, middle, closing).
 * MAT-117: same pattern as /es/tiendas-online/ and the MAT-97/MAT-107 map: message starts with the
 * keyword TIENDA (approved text) + "[ref: web-<source>]" tag; GA4 reads data-cta.
 * EN keeps the bare keyword until the CMO approves an EN message (MAT-112/MAT-114).
 */
export const TIENDA_PRO_CTA = {
  href: {
    es: waLink('landing-tienda-online-a-medida', 'tienda', 'es'),
    en: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('TIENDA [ref: web-landing-custom-online-store]')}`,
  },
  dataCta: { es: 'tienda-pro-landing-wa', en: 'tienda-pro-landing-wa-en' },
} as const;

export const TIENDA_PRO_PRICE = 9500; // 🔢 PEN, sin IGV
export const TIENDA_PLUS_PRICE = 13900; // 🔢 PEN, sin IGV

export type TiendaProCopy = {
  title: string; // <title> without brand suffix
  description: string; // meta ≤ 155
  crumbHome: string;
  crumb: string;
  serviceName: string;
  h1: string;
  lead: string;
  priceLine: string;
  ctaLabel: string;
  ctaNote: string;
  problemTitle: string;
  pains: { h: string; p: string }[];
  includesTitle: string;
  includes: string[];
  stepsTitle: string;
  steps: { h: string; p: string }[];
  midTitle: string;
  caseTitle: string;
  caseName: string;
  caseText: string;
  caseLink: string;
  caseHref: string;
  shopifyTitle: string;
  shopifyText: string;
  shopifyLink?: { label: string; href: string };
  /** Cross-link to the local landing (MAT-117). Anchor = that page's main keyword. ES only. */
  localLink?: { text: string; label: string; href: string };
  faqTitle: string;
  faq: { q: string; a: string }[];
  closingTitle: string;
  closingText: string;
};

export const TIENDA_PRO: Record<Lang, TiendaProCopy> = {
  es: {
    title: 'Tienda online a medida en Perú (vs. Shopify) · Tienda Pro',
    description: 'Tienda online a medida en Perú: cuándo conviene más que Shopify o una plantilla, qué incluye y precio. Código tuyo. Desde S/9,500 sin IGV.',
    crumbHome: 'Inicio',
    crumb: 'Tienda online a medida',
    serviceName: 'Tienda online a medida (Tienda Pro)',
    h1: 'Tienda online a medida para tu negocio en Perú',
    lead: 'Una tienda hecha para cómo vende tu negocio, no una plantilla que te obliga a adaptarte: tus reglas de precios, stock y envíos, pagos peruanos y un panel para gestionar productos y pedidos. El código, el dominio y los datos son tuyos.',
    priceLine: 'Tienda Pro desde S/9,500 · Tienda Plus S/13,900 · Precios sin IGV · 50% al firmar y 50% en la entrega',
    ctaLabel: 'Escribir TIENDA por WhatsApp',
    ctaNote: 'Sin compromiso. Te responde Mathyu, no un bot.',
    problemTitle: '¿Te pasa esto?',
    pains: [
      { h: 'Tus reglas no caben en la plataforma', p: 'Precios por mayor, combos o stock por local que una tienda genérica solo maneja con parches o apps extra.' },
      { h: 'La plantilla ya no te alcanza', p: 'Cuando el catálogo, los pagos o los envíos se complican, una tienda genérica te obliga a hacer todo a mano.' },
      { h: 'Dependes de una plataforma ajena', p: 'Si la plataforma cambia sus planes o sus reglas, tu tienda cambia con ella. En la Tienda Pro el código es tuyo.' },
    ],
    includesTitle: 'Qué incluye la Tienda Pro',
    includes: [
      'Diseño a medida, rápido en celular y optimizado para Google',
      'Pagos con tarjeta (Culqi, Niubiz o Izipay), Yape y Plin',
      'Envíos a Lima y provincias con Shalom y Olva',
      'Panel para gestionar productos, stock, pedidos y promociones',
      'Libro de reclamaciones virtual y políticas de envío, cambios y privacidad',
      'SEO técnico: metadatos, sitemap y datos estructurados de producto',
      'Capacitación para que gestiones tu tienda sin depender de nadie',
    ],
    stepsTitle: 'Cómo trabajamos',
    steps: [
      { h: 'Conversación inicial', p: 'Me cuentas qué vendes, cómo cobras y cómo envías.' },
      { h: 'Propuesta cerrada', p: 'Alcance, plazo y precio por escrito antes de empezar.' },
      { h: 'Construcción con avances', p: 'Ves la tienda crecer en un enlace de prueba.' },
      { h: 'Lanzamiento', p: 'Publicamos, probamos pagos reales y te enseño a usarla.' },
    ],
    midTitle: '¿Quieres saber si tu tienda encaja en la Tienda Pro?',
    caseTitle: 'Un caso real: Twenty',
    caseName: 'Twenty',
    caseText: 'Tienda online de una marca de moda urbana de Gamarra, con pagos con tarjeta (Culqi), Yape y Plin, y envíos por Shalom y Olva con seguimiento de pedidos.',
    caseLink: 'Ver el caso completo →',
    caseHref: '/es/casos/twenty/',
    shopifyTitle: '¿Y si me conviene más Shopify?',
    shopifyText: 'Si tu catálogo es simple y prefieres pagar una suscripción mensual, el paquete Shopify Perú Listo puede ser suficiente. La Tienda Pro conviene cuando necesitas reglas propias de precios, stock o envíos, integraciones a medida o no depender de una plataforma. En la conversación te digo con franqueza cuál te conviene.',
    localLink: { text: '¿Quieres ver qué incluye una tienda con Yape, Plin y tarjeta?', label: 'Tienda online en Perú con Culqi, Niubiz e Izipay', href: '/es/tienda-online-peru/' },
    shopifyLink: { label: 'Ver Shopify Perú Listo', href: '/es/shopify-peru/' },
    faqTitle: 'Preguntas frecuentes',
    faq: [
      { q: '¿Cuánto cuesta una tienda online a medida en Perú?', a: 'La Tienda Pro cuesta desde S/9,500 y la Tienda Plus S/13,900, sin IGV. El precio final se cierra por escrito antes de empezar según tu catálogo e integraciones.' },
      { q: '¿Cómo se paga?', a: '50% al firmar y 50% en la entrega.' },
      { q: '¿Cuándo me conviene una tienda a medida y no una plantilla?', a: 'Cuando necesitas reglas propias de precios, stock o envíos, integraciones a medida o no depender de una plataforma. Si tu catálogo es simple, una plantilla o Shopify puede alcanzarte.' },
      { q: '¿Incluye Yape, Plin y envíos a provincias?', a: 'Sí. Pagos con tarjeta, Yape y Plin en el checkout, y envíos con Shalom y Olva con seguimiento de pedidos.' },
      { q: '¿La tienda es mía?', a: 'Sí. El código, el dominio y los datos son tuyos.' },
      { q: '¿En qué se diferencia de Shopify?', a: 'En Shopify pagas una suscripción y trabajas dentro de sus reglas. La Tienda Pro se construye para tu negocio y el código es tuyo. Si Shopify te alcanza, te lo digo.' },
      { q: '¿Quién hace el trabajo?', a: 'Mathyu dirige tu proyecto y suma especialistas de su red de confianza cuando el alcance lo pide.' },
    ],
    closingTitle: '¿Conversamos sobre tu tienda?',
    closingText: 'Escribe TIENDA por WhatsApp y cuéntame qué vendes. Te respondo con los siguientes pasos.',
  },
  en: {
    title: 'Custom online store in Peru · Store Pro',
    description: 'Custom online store for Peruvian businesses: card, Yape and Plin payments, Shalom and Olva shipping, code you own. Store Pro from S/9,500 + VAT.',
    crumbHome: 'Home',
    crumb: 'Custom online store',
    serviceName: 'Custom online store (Store Pro)',
    h1: 'A custom online store for your business in Peru',
    lead: 'A store built around how your business sells and gets paid: card, Yape and Plin payments, shipping across Peru with Shalom and Olva, and a dashboard for products and orders. You own the code, the domain and the data.',
    priceLine: 'Store Pro from S/9,500 · Store Plus S/13,900 · Prices exclude VAT (IGV) · 50% upfront, 50% on delivery',
    ctaLabel: 'Message TIENDA on WhatsApp',
    ctaNote: 'No commitment. Mathyu replies, not a bot.',
    problemTitle: 'Sound familiar?',
    pains: [
      { h: 'You only sell through WhatsApp and Instagram', p: 'Every sale is a long chat. A store lets customers buy on their own, day or night.' },
      { h: 'Templates no longer fit', p: 'When your catalog, payments or shipping get complex, a generic store makes you do everything by hand.' },
      { h: 'Shipping to the provinces eats your time', p: 'We connect Shalom and Olva so you can track orders without copying tracking numbers.' },
    ],
    includesTitle: "What's included",
    includes: [
      'Custom design, fast on mobile and optimized for Google',
      'Card (Culqi, Niubiz or Izipay), Yape and Plin payments',
      'Shipping to Lima and the provinces with Shalom and Olva',
      'Dashboard for products, stock, orders and promotions',
      'Online complaints book and shipping, returns and privacy policies',
      'Technical SEO: metadata, sitemap and product structured data',
      'Training so you can run your store on your own',
    ],
    stepsTitle: 'How we work',
    steps: [
      { h: 'First conversation', p: 'Tell me what you sell, how you get paid and how you ship.' },
      { h: 'Fixed proposal', p: 'Scope, timeline and price in writing before we start.' },
      { h: 'Build with progress updates', p: 'Watch the store come together on a preview link.' },
      { h: 'Launch', p: 'We go live, test real payments and I show you how to use it.' },
    ],
    midTitle: 'Want to know if Store Pro fits your business?',
    caseTitle: 'A real project: Twenty',
    caseName: 'Twenty',
    caseText: 'Online store for an urban fashion brand from Gamarra, with card (Culqi), Yape and Plin payments and Shalom and Olva shipping with order tracking.',
    caseLink: 'Read the case study →',
    caseHref: '/en/case-studies/twenty/',
    shopifyTitle: 'What if Shopify is enough?',
    shopifyText: "If your catalog is simple and you'd rather pay a monthly subscription, our Shopify Peru package may be enough. Store Pro makes sense when you need your own pricing, stock or shipping rules, custom integrations, or independence from a platform. I'll tell you honestly which one fits.",
    faqTitle: 'FAQ',
    faq: [
      { q: 'How much does a custom online store cost in Peru?', a: 'Store Pro starts at S/9,500 and Store Plus is S/13,900, excluding VAT (IGV). The final price is agreed in writing before we start.' },
      { q: 'Can I accept Yape and Plin?', a: 'Yes. Yape and Plin are built into checkout alongside cards.' },
      { q: 'Do I own the store?', a: 'Yes. The code, the domain and the data are yours.' },
      { q: 'Who does the work?', a: 'Mathyu leads your project and brings in trusted specialists from his network when the scope calls for it.' },
    ],
    closingTitle: "Let's talk about your store",
    closingText: "Send TIENDA on WhatsApp and tell me what you sell. I'll reply with next steps.",
  },
};
