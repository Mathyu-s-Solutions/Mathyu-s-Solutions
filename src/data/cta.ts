/**
 * Single source of truth for every call to action on the site.
 *
 * One primary action everywhere: "Agenda una llamada gratis de 20 min" (Cal.com).
 * One secondary action: WhatsApp with a prefilled message that carries a source tag,
 * so Mathyu knows which page/button produced the lead even without analytics.
 *
 * SETUP: paste your public Cal.com booking link in CAL_URL (e.g. https://cal.com/<usuario>/20min).
 * While CAL_URL is empty, the primary button falls back to WhatsApp, so it is safe to deploy now.
 */
import { SITE } from './site';
import type { Lang } from '../i18n/utils';

export const CAL_URL = ''; // ← pegar aquí el enlace público de Cal.com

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

const UTM_BASE = { utm_source: 'web', utm_medium: 'cta' } as const;

/** Booking link with UTM params (Cal.com stores utm_* on the booking). */
export function calLink(source: CtaSource, lang: Lang = 'es'): string | null {
  if (!CAL_URL) return null;
  const u = new URL(CAL_URL);
  u.searchParams.set('utm_source', UTM_BASE.utm_source);
  u.searchParams.set('utm_medium', UTM_BASE.utm_medium);
  u.searchParams.set('utm_campaign', source);
  u.searchParams.set('utm_content', lang);
  return u.toString();
}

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

/** Primary action href: Cal.com if configured, otherwise WhatsApp. */
export function primaryHref(source: CtaSource, topic: keyof (typeof WA_TEXT)['es'] = 'default', lang: Lang = 'es'): string {
  return calLink(source, lang) ?? waLink(source, topic, lang);
}

export const CTA_LABEL: Record<Lang, { primary: string; secondary: string; note: string }> = {
  es: {
    primary: 'Agenda una llamada gratis de 20 min',
    secondary: 'o escríbeme por WhatsApp',
    note: 'Sin compromiso. Hablas directo conmigo, Mathyu.',
  },
  en: {
    primary: 'Book a free 20-min call',
    secondary: 'or message me on WhatsApp',
    note: 'No commitment. You talk directly to me, Mathyu.',
  },
};

export const APIS_URL = 'https://apis.mathyusolutions.com/?utm_source=mathyusolutions&utm_medium=referral&utm_campaign=main-site';
