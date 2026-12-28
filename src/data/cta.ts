/**
 * Single source of truth for the calls to action.
 *
 * Primary action: book a meeting on Calendly (Booking.astro + scripts/booking.ts).
 * Secondary action: WhatsApp with a prefilled message that carries a source tag,
 * so Mathyu knows which page/button produced the lead even without analytics.
 */
import { SITE } from './site';
import type { Lang } from '../i18n/utils';

/** Public Calendly link. The only place to change it. */
export const CALENDLY_URL = 'https://calendly.com/mathyusolutions/30min';

/** Where the click happened. Keep values short, lowercase, kebab-case. */
export type CtaSource =
  | 'nav'
  | 'hero'
  | 'pricing-tienda'
  | 'pricing-mvp'
  | 'pricing-chatbot'
  | 'pricing-cuidado'
  | 'cases'
  | 'founder'
  | 'contact'
  | 'footer'
  | 'floating'
  | `landing-${string}`;

const WA_TEXT: Record<Lang, Record<string, string>> = {
  es: {
    default: 'Hola Mathyu, vengo de la web. Quiero conversar sobre un proyecto.',
    tienda: 'Hola Mathyu, vengo de la web. Quiero una tienda online con pagos peruanos (Yape/Plin/tarjeta).',
    mvp: 'Hola Mathyu, vengo de la web. Quiero validar o construir un MVP.',
    chatbot: 'Hola Mathyu, vengo de la web. Quiero un chatbot con IA para WhatsApp.',
    cuidado: 'Hola Mathyu, vengo de la web. Quiero un plan de mantenimiento para mi web o sistema.',
    apis: 'Hola Mathyu, vengo de la web. Tengo una consulta sobre Mathyu\'s APIs (Shalom/Olva/SUNAT).',
  },
  en: {
    default: "Hi Mathyu, I found you on your website. I'd like to talk about a project.",
    tienda: "Hi Mathyu, I found you on your website. I'd like an online store.",
    mvp: "Hi Mathyu, I found you on your website. I'd like to build or validate an MVP.",
    chatbot: "Hi Mathyu, I found you on your website. I'd like an AI chatbot for WhatsApp.",
    cuidado: "Hi Mathyu, I found you on your website. I'd like a maintenance plan.",
    apis: "Hi Mathyu, I have a question about Mathyu's APIs.",
  },
};

/**
 * wa.me link with prefilled text + a short reference tag, e.g. "[ref: web-hero]".
 * WhatsApp ignores URL params, so the tag inside the message is our "UTM".
 */
export function waLink(source: CtaSource, topic: keyof (typeof WA_TEXT)['es'] = 'default', lang: Lang = 'es'): string {
  const text = `${WA_TEXT[lang][topic] ?? WA_TEXT[lang].default} [ref: web-${source}]`;
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const APIS_URL = 'https://apis.mathyusolutions.com/?utm_source=mathyusolutions&utm_medium=referral&utm_campaign=main-site';
