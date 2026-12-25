#!/usr/bin/env bash
# MAT-33 · Verificación del paquete de ventas (PR #5). Corre desde cualquier terminal con curl:
#   bash scripts/verificar-paquete.sh                         # producción
#   bash scripts/verificar-paquete.sh https://<preview>.vercel.app
#   bash scripts/verificar-paquete.sh http://localhost:4321   # tras `pnpm build && pnpm preview`
# Termina con "RESULTADO: OK" o con la lista de fallas.
BASE="${1:-https://mathyusolutions.com}"; BASE="${BASE%/}"
FAIL=0; ok(){ printf '  ok   %s\n' "$1"; }; ko(){ printf '  FAIL %s\n' "$1"; FAIL=$((FAIL+1)); }
get(){ curl -sL --max-time 25 -A 'mat33-verificar' "$BASE$1"; }
code(){ curl -s -o /dev/null -w '%{http_code}' -L --max-time 25 -A 'mat33-verificar' "$BASE$1"; }
# path | expect canonical path | hreflang en? (yes/no) | strings that must appear (;-separated)
PAGES=(
  "/es/|/es/|yes|id=\"quien-programa\";pricing-wa-tienda;id=\"referidos\";cf-referral;/es/apis/"
  "/en/|/en/|yes|id=\"who-builds\";pricing-wa-shopify;/en/apis/"
  "/es/apis/|/es/apis/|yes|SoftwareApplication;utm_campaign=apis-menu"
  "/en/apis/|/en/apis/|yes|SoftwareApplication;utm_campaign=apis-menu"
  "/es/tienda-online-peru/|/es/tienda-online-peru/|no|FAQPage;S/9,500;/es/calculadora-tienda-online/"
  "/es/tienda-online-a-medida/|/es/tienda-online-a-medida/|yes|tienda-pro-landing-wa;FAQPage"
  "/en/custom-online-store/|/en/custom-online-store/|yes|tienda-pro-landing-wa-en"
  "/es/shopify-peru/|/es/shopify-peru/|yes|text=SHOPIFY;S/6,500"
  "/en/shopify-peru/|/en/shopify-peru/|yes|text=SHOPIFY"
  "/es/blog/shopify-woocommerce-o-tienda-a-medida-peru/|/es/blog/shopify-woocommerce-o-tienda-a-medida-peru/|no|text=SHOPIFY"
  "/es/desarrollo-mvp-peru/|/es/desarrollo-mvp-peru/|no|FAQPage;S/18,500;/es/diagnostico-idea-app/"
  "/es/chatbot-whatsapp-peru/|/es/chatbot-whatsapp-peru/|no|FAQPage;S/7,500;/es/calculadora-chatbot-whatsapp/"
  "/es/mantenimiento-web-lima/|/es/mantenimiento-web-lima/|no|FAQPage;S/690;/es/revisar-mi-web/"
  "/es/calculadora-tienda-online/|/es/calculadora-tienda-online/|no|WebApplication;calc-wa-tienda"
  "/es/calculadora-chatbot-whatsapp/|/es/calculadora-chatbot-whatsapp/|no|WebApplication"
  "/es/diagnostico-idea-app/|/es/diagnostico-idea-app/|no|WebApplication;calc-wa-mvp"
  "/es/revisar-mi-web/|/es/revisar-mi-web/|no|hc-form"
  "/es/herramientas-gratis/|/es/herramientas-gratis/|no|/es/calculadora-tienda-online/;/es/diagnostico-idea-app/;/es/calculadora-chatbot-whatsapp/"
  "/es/blog/cuanto-cuesta-tienda-online-peru/|/es/blog/cuanto-cuesta-tienda-online-peru/|no|FAQPage;blog-wa-costo-tienda"
  "/es/blog/aceptar-yape-plin-tarjeta-tienda-online/|/es/blog/aceptar-yape-plin-tarjeta-tienda-online/|no|FAQPage;blog-wa-yape-plin"
  "/es/blog/chatbot-whatsapp-para-empresas-peru/|/es/blog/chatbot-whatsapp-para-empresas-peru/|no|/es/chatbot-whatsapp-peru/;blog-wa-ia"
  "/es/blog/senales-tienda-online-a-medida/|/es/blog/senales-tienda-online-a-medida/|no|blog-wa-senales-medida"
  "/es/blog/cuanto-cuesta-mvp-app-startup-peru/|/es/blog/cuanto-cuesta-mvp-app-startup-peru/|no|blog-wa-mvp"
  "/es/facturacion-electronica-api-peru/|/es/facturacion-electronica-api-peru/|no|FAQPage;BlogPosting"
  "/es/software-con-ia/|/es/software-con-ia/|yes|S/7,500;svc-hero-wa-ia"
  "/es/desarrollo-de-apps/|/es/desarrollo-de-apps/|yes|S/18,500;svc-wa-mvp"
)
echo "Verificando $BASE"
for row in "${PAGES[@]}"; do
  IFS='|' read -r p canon en must <<<"$row"
  c=$(code "$p"); [ "$c" = 200 ] || { ko "$p → HTTP $c"; continue; }
  h=$(get "$p")
  echo "$h" | grep -q "<link rel=\"canonical\" href=\"https://mathyusolutions.com$canon\"" && ok "$p canonical" || ko "$p canonical ≠ $canon"
  n=$(echo "$h" | grep -o '<link rel="alternate" hreflang="en"' | wc -l)
  if [ "$en" = yes ]; then [ "$n" -ge 1 ] && ok "$p hreflang en" || ko "$p sin hreflang en"; else [ "$n" -eq 0 ] && ok "$p sin hreflang en (solo ES)" || ko "$p tiene hreflang en y es solo ES"; fi
  echo "$h" | grep -q 'application/ld+json' && ok "$p JSON-LD" || ko "$p sin JSON-LD"
  IFS=';' read -ra M <<<"$must"; for m in "${M[@]}"; do echo "$h" | grep -qF -- "$m" && ok "$p contiene $m" || ko "$p NO contiene $m"; done
done
# Global: WhatsApp sin texto, textos retirados, sitemap
for p in /es/ /en/ /es/desarrollo-web/ /es/blog/ /es/casos/ /en/blog/; do
  b=$(get "$p" | grep -o 'href="https://wa.me/51994283802"' | wc -l); [ "$b" -eq 0 ] && ok "$p 0 wa.me sin texto" || ko "$p tiene $b wa.me sin texto"
done
for p in /es/ /en/; do get "$p" | grep -q 'Laura Ramírez\|3–5 personas\|3–5 people\|\[confirmar' && ko "$p tiene textos retirados" || ok "$p sin textos retirados"; done
sm=$(curl -sL "$BASE/sitemap-0.xml"); for p in /es/tienda-online-peru/ /es/apis/ /es/facturacion-electronica-api-peru/; do echo "$sm" | grep -q "$p" && ok "sitemap $p" || ko "sitemap sin $p"; done
echo; [ "$FAIL" -eq 0 ] && echo "RESULTADO: OK" || { echo "RESULTADO: $FAIL fallas"; exit 1; }
