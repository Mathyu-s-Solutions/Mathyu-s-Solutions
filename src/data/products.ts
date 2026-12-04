import type { Lang } from "./../i18n/utils";

/**
 * Our own products that live on their own subdomain. They are linked from the
 * footer (every page) and from their case study, with the name people search
 * for ("API de Olva", "API de Shalom") as the anchor text: these links are how
 * Google finds and trusts the subdomains, which are young and barely linked.
 */
export interface Product {
  id: "shalom" | "olva" | "sunat";
  href: string;
  name: Record<Lang, string>;
  /** Shorter name for the footer column. */
  short: Record<Lang, string>;
  /** What it does, in a few words, for the case page list. */
  blurb: Record<Lang, string>;
}

export const PRODUCTS: Product[] = [
  {
    id: "shalom",
    href: "https://shalom.mathyusolutions.com/",
    name: { es: "API de Shalom", en: "Shalom API" },
    short: { es: "API de Shalom", en: "Shalom API" },
    blurb: {
      es: "rastreo de envíos, agencias, cotización y guías con Shalom Pro",
      en: "shipment tracking, branches, quotes and Shalom Pro waybills",
    },
  },
  {
    id: "olva",
    href: "https://olva.mathyusolutions.com/",
    name: { es: "API de Olva Courier", en: "Olva Courier API" },
    short: { es: "API de Olva", en: "Olva API" },
    blurb: {
      es: "rastreo en lote, oficinas, ubigeos, cotización y registro de envíos",
      en: "batch tracking, branches, ubigeos, quotes and shipment booking",
    },
  },
  {
    id: "sunat",
    href: "https://sunat.mathyusolutions.com/",
    name: { es: "API de facturación electrónica SUNAT", en: "SUNAT e-invoicing API" },
    short: { es: "API de SUNAT", en: "SUNAT API" },
    blurb: {
      es: "facturas, boletas, notas, guías de remisión y consultas RUC",
      en: "invoices, receipts, credit notes, waybills and RUC lookups",
    },
  },
];

export const PRODUCTS_UI: Record<Lang, { footer: string; caseTitle: string; caseIntro: string }> = {
  es: {
    footer: "Productos",
    caseTitle: "Cada API, en su sitio",
    caseIntro: "Cada API tiene su propia página con documentación, precios y prueba gratis:",
  },
  en: {
    footer: "Products",
    caseTitle: "Each API, on its own site",
    caseIntro: "Each API has its own site with docs, pricing and a free trial:",
  },
};
