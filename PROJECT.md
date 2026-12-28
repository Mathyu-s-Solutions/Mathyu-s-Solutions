# Mathyu's Solutions — sitio web (Astro)

Landing bilingüe (ES/EN) con foco en **SEO**, **performance** y **0 JS de terceros**,
construida con **Astro 6** + **pnpm**. Salida 100% estática.

Implementa el diseño de referencia en [design/](design/) siguiendo el handoff de
[README.md](README.md). Esta guía documenta el sitio ya construido.

## Comandos

```bash
pnpm install      # instalar dependencias
pnpm dev          # servidor de desarrollo  → http://localhost:4321
pnpm build        # astro check (tipos) + build estático → dist/
pnpm preview      # sirve dist/ localmente
pnpm og           # regenera public/og-image.png (1200×630) con sharp
```

## Arquitectura

```
src/
├─ pages/
│  ├─ es/index.astro     # landing español  (/es/)  ← indexada como default
│  ├─ en/index.astro     # landing inglés   (/en/)
│  └─ 404.astro          # noindex
│  (la raíz "/" redirige a /es/ vía redirects en astro.config.mjs)
├─ layouts/BaseLayout.astro   # <head>: SEO, hreflang, OG/Twitter, JSON-LD, fuentes, anti-FOUC
├─ components/
│  ├─ Landing.astro      # compone todas las secciones
│  ├─ Nav · Hero · Services · Process · Cases · Testimonials · Pricing · Contact · Footer
│  ├─ HeroTerminal (tech) · HeroBizCard (negocio) · TrustStrip
│  ├─ controls/ ThemeToggle · AudienceToggle · LangToggle
│  ├─ ServiceIllustrations/  # 5 SVG (Web/Mobile/AI/DevOps/Cloud)
│  ├─ ContactModal.astro
│  └─ SiteBehavior.astro # ÚNICO script de cliente (tema, audiencia, tabs, ventana para agendar, reveal)
├─ i18n/
│  ├─ es.json · en.json  # { tech: {...}, biz: {...} }  (extraído de design/ms-content.js)
│  └─ utils.ts           # t(lang, audience, key) + audienceDict()
├─ data/ site.ts · cases.ts
└─ styles/ tokens.css · global.css
public/ favicon.svg · og-image.png · robots.txt
```

### Idioma vs. audiencia
- **Idioma (ES/EN)** → rutas estáticas (`/es/`, `/en/`) con `hreflang` correcto. SEO indexa ambas.
- **Audiencia (Técnico/Negocio)** → toggle de cliente. El HTML se renderiza en modo *técnico*
  (lo que se indexa); al cambiar a *negocio*, `SiteBehavior` intercambia los textos con el
  diccionario `biz` embebido y muestra los bloques `.biz-only`. Sin recarga, sin red.

### Capa 3D: agentes (Three.js)
Robots "agentes" modelados y animados por código (sin archivos de modelo ni imágenes),
en `src/scripts/agents/`:

| Escena | Dónde | Qué hace |
|---|---|---|
| `scenes/hero.ts` | columna derecha del hero | Isla "Agent HQ": 5 agentes programan, cargan bloques a una cinta hacia un portal de deploy, revisan el rack. Hover = saludan, clic = salto. Alimenta la terminal en vivo (modo técnico). |
| `scenes/shop.ts` | sección "Pruébalo en vivo" (`Playground.astro`, `#demo`) | El visitante elige su negocio (restaurante, tienda, clínica, academia, inmobiliaria, delivery): los agentes construyen el local, un cliente robot compra, ciclo día/noche. El chat de WhatsApp, los avisos y el botón que manda lo elegido con la reserva viven en `Playground.astro`; los textos en `src/data/playground.ts`. |
| `scenes/process.ts` | sección Proceso | Sección fijada (pin en `Motion.astro`); el scroll hace caminar al agente por 5 estaciones. |
| `scenes/guide.ts` | esquina inferior derecha | Robot que camina mientras haces scroll y cambia de objeto por sección; clic = ventana para agendar. Solo ≥900px. |
| `scenes/parade.ts` | sobre el footer | Agentes desfilando con cajas, globos y tablets. |

- **Carga:** `Agents3D.astro` importa Three.js solo tras `load` + idle o la primera interacción → no afecta LCP.
- **Rendimiento:** un canvas por escena, se renderiza solo si está en pantalla, DPR limitado.
- **Accesibilidad:** con `prefers-reduced-motion` no hay pin ni guía y las escenas quedan en un cuadro fijo; sin JS/WebGL el sitio conserva su layout estático.
- **Robot y accesorios:** `robot.ts` · **colores por tema:** `palette.ts` · **progreso del pin:** `bus.ts`.

## Editar contenido
- **Textos:** `src/i18n/es.json` y `src/i18n/en.json` (estructura `tech` / `biz`).
- **Proyectos/casos:** `src/data/cases.ts`.
- **Datos del negocio** (email, teléfono, RUC, WhatsApp): `src/data/site.ts`.
- **Colores/tipografía:** `src/styles/tokens.css`.

## Agendar una reunión
Sin formulario ni backend: el calendario de Calendly sale dentro de la página, en la sección Contacto y en la
ventana que abre todo botón con `data-modal-open`. El enlace está solo en `CALENDLY_URL` (`src/data/cta.ts`).
`src/scripts/booking.ts` pide el script de Calendly recién cuando hace falta. Cada botón manda su nombre
(`data-book-source`, queda en Calendly como `utm_campaign`) y, si aplica, una nota (`data-book-note`) que llega
en la primera pregunta de Calendly. WhatsApp y correo siguen en `src/data/site.ts`.

## SEO incluido
Un solo `<h1>` por página · jerarquía h1→h2→h3 · canonical · `hreflang` (es-PE/en/x-default) ·
Open Graph + Twitter Card con imagen 1200×630 · JSON-LD `Organization` + `ProfessionalService` ·
`sitemap-index.xml` con alternates · `robots.txt` · fuentes self-hosted (`font-display: swap`) ·
CSS crítico inline · reduced-motion.

## Deploy en Cloudflare Workers
El sitio es estático; `wrangler.jsonc` publica `dist/` como el Worker `mathyu-solutions-web`:
1. Build command: `pnpm build` · Deploy command: `pnpm exec wrangler deploy`.
2. Redirecciones en `public/_redirects` y cabeceras en `public/_headers` (`vercel.json` es lo mismo para Vercel).

No se necesita adapter ni variables de entorno. Si cambias el dominio, actualiza `site`
en `astro.config.mjs` y las URLs en `src/data/site.ts`.

> Alternativas: el mismo `dist/` sirve en Vercel, Netlify o GitHub Pages sin cambios.
