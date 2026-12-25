/**
 * MAT-60: social images for the Shopify landing and the comparison article (1200×630).
 * No third-party logos (Shopify, Culqi, Izipay, Yape, Plin): text and generic icons only.
 * Run: node scripts/og-shopify.mjs   — re-run if the price (🔢) changes.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const pub = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const PRICE = 'S/6,500'; // 🔢 keep in sync with src/data/shopifyPeru.ts
const WEEKS = '3–4';     // 🔢

const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#11161b"/>
  <rect x="20" y="20" width="1160" height="590" rx="24" fill="none" stroke="#7fd99a" stroke-opacity="0.18" stroke-width="2"/>
  ${inner}
  <text x="90" y="560" font-family="monospace" font-size="24" fill="#6a7280">mathyusolutions.com</text>
</svg>`;

// Landing: generic phone mockup with a generic store + offer text.
const landing = frame(`
  <g transform="translate(860 90)">
    <rect width="240" height="450" rx="34" fill="#191e23" stroke="#2a3038" stroke-width="4"/>
    <rect x="20" y="40" width="200" height="60" rx="10" fill="#232a31"/>
    <rect x="20" y="120" width="92" height="110" rx="10" fill="#7fd99a" fill-opacity="0.25"/>
    <rect x="128" y="120" width="92" height="110" rx="10" fill="#7fd99a" fill-opacity="0.25"/>
    <rect x="20" y="250" width="92" height="110" rx="10" fill="#7fd99a" fill-opacity="0.25"/>
    <rect x="128" y="250" width="92" height="110" rx="10" fill="#7fd99a" fill-opacity="0.25"/>
    <rect x="20" y="380" width="200" height="44" rx="22" fill="#7fd99a"/>
  </g>
  <text x="90" y="250" font-family="sans-serif" font-weight="700" font-size="66" fill="#f5f7fa">Shopify Perú Listo</text>
  <text x="92" y="330" font-family="monospace" font-size="40" fill="#7fd99a">${PRICE} · ${WEEKS} semanas</text>
  <text x="92" y="400" font-family="sans-serif" font-size="27" fill="#b9c2cc">Tarjeta, Yape y Plin · Shalom y Olva · Boleta SUNAT</text>`);

// Article: 3 columns cart / gear / blueprint.
const article = frame(`
  <text x="90" y="130" font-family="sans-serif" font-weight="700" font-size="44" fill="#f5f7fa">¿Cuál te conviene para vender en Perú?</text>
  <g fill="none" stroke="#7fd99a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M150 230h36l36 135h162l27-99H196"/><circle cx="246" cy="400" r="14"/><circle cx="364" cy="400" r="14"/>
    <circle cx="600" cy="310" r="42"/><path d="M600 215v33M600 372v33M505 310h33M662 310h33M533 243l23 23M644 354l23 23M533 377l23-23M644 266l23-23"/>
    <rect x="880" y="220" width="190" height="180" rx="10"/><path d="M880 276h190M946 276v124M946 340h124"/>
  </g>
  <g font-family="sans-serif" font-size="36" font-weight="700" fill="#f5f7fa" text-anchor="middle">
    <text x="290" y="480">Shopify</text><text x="600" y="480">WooCommerce</text><text x="975" y="480">A medida</text>
  </g>`);

await sharp(Buffer.from(landing)).png().toFile(join(pub, 'og-shopify-peru.png'));
await sharp(Buffer.from(article)).png().toFile(join(pub, 'og-shopify-vs-medida.png'));
console.log('Wrote og-shopify-peru.png and og-shopify-vs-medida.png');
