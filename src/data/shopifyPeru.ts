/**
 * "Shopify Perú Listo" (MAT-60). Copy source: CMO documents `landing-shopify-peru` and
 * `articulo-shopify-vs-medida` (MAT-55, shared in MAT-74). Numbers validated by Ventas (MAT-49).
 * 🔢 = numbers that may change. Change them HERE only.
 * Rules: no Shopify prices, no client figures, no third-party logos.
 */
export const SHOPIFY = {
  price: 6500,            // 🔢 PEN, sin IGV
  priceLabel: 'S/6,500',  // 🔢
  weeks: '3–4',           // 🔢
  extra50: 'S/500',       // 🔢 per 50 extra products
  migrationFrom: 'S/1,200', // 🔢
  tiendaProFrom: 'S/9,500',
} as const;

/** Single CTA (same action repeated in hero / middle / closing). */
export const SHOPIFY_WA = 'https://wa.me/51994283802?text=SHOPIFY';

export const SHOPIFY_PATHS = {
  es: '/es/shopify-peru/',
  en: '/en/shopify-peru/',
  article: '/es/blog/shopify-woocommerce-o-tienda-a-medida-peru/',
} as const;

/** Real anchor of the Pricing section on the home page. */
export const PRICING_ES = '/es/#soluciones';
export const PRICING_EN = '/en/#solutions';

/**
 * Internal links that may not be live yet. Brief: "si alguno da 404 al publicar, quitar solo ese enlace".
 * Checked against production on 24/12/2026 with curl. Set to true when the page returns 200,
 * and the link renders automatically.
 */
export const LIVE: Record<string, boolean> = {
  '/es/casos/twenty/': true,                                   // 200 on 24/12/2026
  '/es/blog/': true,                                           // 200 on 24/12/2026
  '/es/blog/cuanto-cuesta-tienda-online-peru/': false,         // 404 on 24/12/2026 (MAT-16)
  '/es/blog/aceptar-yape-plin-tarjeta-tienda-online/': false,  // 404 on 24/12/2026 (MAT-16)
  '/es/calculadora-tienda-online/': false,                     // 404 on 24/12/2026 (MAT-36)
  '/es/tienda-online-a-medida/': true,                         // MAT-66, ships in PR #5
  [SHOPIFY_PATHS.article]: true,                               // ships with this branch
  [SHOPIFY_PATHS.es]: true,                                    // ships with this branch
};
export const isLive = (href: string) => LIVE[href] !== false;

/** Tienda Pro destination: dedicated landing once MAT-66 is live, Pricing anchor until then. */
export const tiendaProHref = () => (isLive('/es/tienda-online-a-medida/') ? '/es/tienda-online-a-medida/' : PRICING_ES);
