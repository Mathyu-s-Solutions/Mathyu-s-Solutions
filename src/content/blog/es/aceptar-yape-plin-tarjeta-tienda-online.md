---
lang: es
title: "Yape, Plin y tarjeta en tu tienda: Culqi, Niubiz o Izipay"
heading: "Cómo aceptar Yape, Plin y tarjeta en tu tienda online: Culqi, Niubiz o Izipay"
description: "Cobra con Yape, Plin y tarjeta en tu tienda online en Perú: qué hace una pasarela, cómo elegir entre Culqi, Niubiz e Izipay y qué revisar antes de firmar."
pubDate: 2026-12-24
updatedDate: 2026-12-24
tags: ["Ecommerce", "Pagos", "Perú"]
imageAlt: "Checkout con Yape, Plin y tarjeta en una tienda online peruana"
faqs:
  - q: "¿Puedo aceptar Yape en mi web sin una pasarela?"
    a: "Sí, de forma manual (mostrando tu QR y confirmando cada captura), pero no es automático y depende de que tú revises cada pago."
  - q: "¿Cuánto cobra Culqi, Niubiz o Izipay?"
    a: "Cada pasarela fija su comisión y puede cambiarla. Revisa su web oficial o pide la tarifa por escrito al afiliarte."
  - q: "¿Necesito RUC para tener una pasarela de pago?"
    a: "En general, las pasarelas piden datos del negocio para afiliarte. Confirma los requisitos actuales con la pasarela que elijas."
  - q: "¿Cuánto demora integrar una pasarela en mi tienda?"
    a: "Depende de tu plataforma y de la pasarela. En una tienda a medida, la integración se incluye en el proyecto; lo que más tarda suele ser la afiliación."
howTo:
  name: "Cómo integrar una pasarela de pago en tu tienda online"
  steps:
    - name: "Afiliación"
      text: "Abres tu cuenta comercial con la pasarela (RUC, cuenta bancaria, datos del negocio). Lo haces tú, porque el contrato y el dinero son tuyos."
    - name: "Ambiente de pruebas"
      text: "El desarrollador conecta la tienda con las credenciales de prueba y simula pagos aprobados, rechazados y anulados."
    - name: "Confirmación automática"
      text: "La tienda escucha la respuesta de la pasarela para marcar el pedido como pagado, descontar stock y avisarte."
    - name: "Pase a producción"
      text: "Se cambian las credenciales por las reales y se hace una compra real de bajo monto para verificar todo."
    - name: "Monitoreo"
      text: "Los primeros días se revisa que cada pago aprobado aparezca en tu cuenta y en tu reporte."
service: web
---

En Perú, un cliente que no encuentra **Yape** en tu checkout muchas veces no busca otra forma de pagar: cierra la pestaña y te escribe por WhatsApp, o se va con otro. Por eso, aceptar Yape, Plin y tarjeta en tu tienda online no es un detalle técnico: es la diferencia entre vender solo o tener que cobrar cada pedido a mano.

En esta guía te explico cómo funciona, qué opciones hay y cómo elegir entre las pasarelas más usadas en Perú, sin letra chica.

## Primero: ¿qué es una pasarela de pago?

Es el servicio que **cobra por ti** en tu web. Tu cliente ingresa su tarjeta o paga con su billetera, la pasarela valida el pago, te confirma la venta y te deposita el dinero en tu cuenta, descontando una comisión.

Sin pasarela, la alternativa es la que muchos negocios usan hoy: mostrar un número de Yape, esperar la captura y confirmar a mano. Funciona cuando vendes poco, pero tiene tres problemas:

1. **Tú eres la pasarela:** revisas cada captura y cada abono.
2. **Riesgo de capturas falsas** si no verificas en tu app antes de despachar.
3. **No escala:** de noche o en campaña, los pedidos esperan a que contestes.

## Las 3 formas de cobrar con Yape y Plin en tu web

### Opción 1: Yape o Plin "manual"
Muestras tu QR o número y confirmas cada pago tú mismo. Costo de desarrollo: casi nada. Costo en tiempo: todo.

### Opción 2: Pasarela de pago integrada
El cliente elige Yape, Plin o tarjeta dentro del checkout y la tienda recibe la confirmación automáticamente. El pedido pasa a "pagado" solo, sin que tú intervengas. Es lo que recomendamos cuando ya vendes todos los días.

### Opción 3: Link de pago
La pasarela te genera un enlace que envías por WhatsApp o redes. Sirve si todavía no tienes tienda online, pero cada venta sigue empezando en una conversación. Si ese es tu caso, un [chatbot de WhatsApp con IA](/es/blog/chatbot-whatsapp-para-empresas-peru/) puede enviar el link y confirmar el pago por ti.

## Culqi, Niubiz o Izipay: cómo elegir

Las tres son pasarelas conocidas en el mercado peruano y ofrecen pago con tarjeta y con billeteras digitales. Qué billeteras puedes activar (Yape, Plin u otras) y en qué tipo de integración (checkout web, link de pago o QR) depende de cada pasarela y cambia con el tiempo, así que revísalo en su web oficial o pídelo por escrito al afiliarte. No te voy a decir "la mejor": depende de tu negocio. Lo que sí te puedo dar son las preguntas que hacemos antes de integrar cualquiera.

### Las 7 preguntas para comparar pasarelas
1. **¿Qué métodos acepta hoy?** Tarjetas de crédito y débito, Yape, Plin, pago en efectivo o banca por internet.
2. **¿Cuál es la comisión por venta?** Pídela por escrito y pregunta si cambia según el método (tarjeta vs. billetera) o según tu volumen.
3. **¿Hay costos fijos?** Afiliación, mensualidad, devoluciones o contracargos.
4. **¿En cuánto tiempo me abonan y a qué banco?** Esto impacta tu caja.
5. **¿Qué tan fácil es integrarla?** ¿Tiene documentación clara, ambiente de pruebas y plugins para tu plataforma?
6. **¿Cómo se ve el checkout en el celular?** Pide probarlo tú mismo como cliente.
7. **¿Qué soporte tiene si un pago falla un sábado en la noche?**

Con esas respuestas en una tabla, la elección casi siempre es obvia. Si quieres ver los criterios con más detalle, lee [pasarelas de pago en Perú: cuál elegir para tu web](/es/blog/pasarelas-de-pago-en-peru-cual-elegir/).

### Un criterio práctico
- Si **ya tienes POS** de una de ellas en tu tienda física, pregunta primero ahí: a veces conviene tener todo con el mismo proveedor y en el mismo reporte.
- Si **casi todos tus clientes pagan con Yape**, prioriza la experiencia con billetera: que el cliente pague en pocos toques sin salir de la compra.
- Si **vendes a provincias o a empresas**, revisa también tarjetas y efectivo.

## Paso a paso: cómo se integra una pasarela en tu tienda

1. **Afiliación:** abres tu cuenta comercial con la pasarela (RUC, cuenta bancaria, datos del negocio). Esto lo haces tú, porque el contrato y el dinero son tuyos.
2. **Ambiente de pruebas:** el desarrollador conecta la tienda con las credenciales de prueba y simula pagos aprobados, rechazados y anulados.
3. **Confirmación automática:** la tienda escucha la respuesta de la pasarela para marcar el pedido como pagado, descontar stock y avisarte. Este paso es el que más se hace mal: si falla, terminas con pedidos "pagados" que no se pagaron o al revés.
4. **Pase a producción:** se cambian las credenciales por las reales y se hace una compra real de bajo monto para verificar todo.
5. **Monitoreo:** revisar los primeros días que cada pago aprobado aparezca en tu cuenta y en tu reporte.

## Qué hicimos en Twenty

En [Twenty](/es/casos/twenty/), una marca de moda de Gamarra, el reto era que comprar en la web fuera **tan fácil como pedir por WhatsApp**. Su tienda online (twentymoda.com) acepta tarjeta vía Culqi, Yape y Plin, y cada venta entra directo a un panel donde el dueño ve las ventas **por medio de pago**, junto con lo vendido en la tienda física.

Así sabe, sin cuadrar a mano, cuánto entró por cada método de pago y por cada canal. Esa es la ventaja de una integración bien hecha: el cobro no termina en el pago, termina en tu reporte.

## Errores comunes que vemos

- **Mostrar Yape solo en la última pantalla.** Dilo desde la página del producto: "Paga con Yape, Plin o tarjeta".
- **No probar en celular.** La mayoría de tus clientes compra desde el teléfono.
- **No tener política de devoluciones clara.** La pasarela y tu cliente te la van a pedir.
- **Dejar la cuenta de la pasarela a nombre del desarrollador.** Siempre a tu nombre y con tu RUC.
- **Olvidar el Libro de Reclamaciones virtual.** Es obligatorio para vender en línea en Perú.

## ¿Quieres cobrar con Yape, Plin y tarjeta sin revisar capturas?

Escríbeme por WhatsApp con la palabra **PAGOS**. Revisamos cómo cobras hoy y te digo qué pasarela y qué integración te conviene. Hablas directo conmigo, la persona que lo programa.

👉 <a href="https://wa.me/51994283802?text=PAGOS%20-%20Quiero%20cobrar%20con%20Yape%2C%20Plin%20y%20tarjeta%20en%20mi%20tienda" target="_blank" rel="noopener" data-cta="blog-wa-pagos">Escribir por WhatsApp</a>

¿Todavía no tienes tienda online? Lee [cuánto cuesta una tienda online en Perú](/es/blog/cuanto-cuesta-tienda-online-peru/).

<script type="application/ld+json">{"@context": "https://schema.org", "@type": "HowTo", "@id": "https://mathyusolutions.com/es/blog/aceptar-yape-plin-tarjeta-tienda-online/#howto", "name": "Cómo integrar una pasarela de pago en tu tienda online", "inLanguage": "es-PE", "step": [{"@type": "HowToStep", "position": 1, "name": "Afiliación", "text": "Abres tu cuenta comercial con la pasarela (RUC, cuenta bancaria, datos del negocio). Lo haces tú, porque el contrato y el dinero son tuyos."}, {"@type": "HowToStep", "position": 2, "name": "Ambiente de pruebas", "text": "El desarrollador conecta la tienda con las credenciales de prueba y simula pagos aprobados, rechazados y anulados."}, {"@type": "HowToStep", "position": 3, "name": "Confirmación automática", "text": "La tienda escucha la respuesta de la pasarela para marcar el pedido como pagado, descontar stock y avisarte."}, {"@type": "HowToStep", "position": 4, "name": "Pase a producción", "text": "Se cambian las credenciales por las reales y se hace una compra real de bajo monto para verificar todo."}, {"@type": "HowToStep", "position": 5, "name": "Monitoreo", "text": "Los primeros días se revisa que cada pago aprobado aparezca en tu cuenta y en tu reporte."}]}</script>
