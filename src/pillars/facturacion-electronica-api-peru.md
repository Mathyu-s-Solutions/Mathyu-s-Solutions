## Resumen en 30 segundos

Emitir **facturación electrónica por API** significa que tu sistema (tu tienda online, tu ERP o tu app) crea la boleta o la factura en el mismo momento de la venta, sin que nadie copie datos en el portal de SUNAT. Aquí explicamos qué comprobantes cubre, en qué se diferencia del portal o de un sistema de escritorio y cómo comparar proveedores en Perú, con precios públicos y fuentes.

> *Guía técnica de referencia, actualizada al 24/12/2026. No es asesoría tributaria: el tratamiento de cada operación lo define el emisor con su contador.*

## Qué es emitir comprobantes por API

Una **API** es una puerta para que dos sistemas se hablen. En facturación electrónica, tu backend envía los datos de la venta (cliente, productos, precios) en un JSON, y el servicio devuelve el comprobante emitido: el **XML firmado**, la **constancia de recepción (CDR)** de SUNAT y un **PDF** para tu cliente.

Lo que la API hace por ti, y que harías a mano con otras opciones:

- Arma el XML en el formato UBL 2.1 que pide SUNAT.
- Calcula el IGV y los totales, y los valida antes de enviar.
- Firma el comprobante y lo envía.
- Lleva los correlativos de cada serie.
- Te devuelve el estado (aceptado, rechazado u observado) y guarda los archivos.

Para una tienda online es la forma práctica de emitir en cada venta: la boleta sale al confirmarse el pago.

## Portal SUNAT, sistema de escritorio o API: cuál te conviene

| Opción | Cómo se emite | Costo | Cuándo tiene sentido |
|---|---|---|---|
| **Portal SUNAT (SEE-SOL)** | A mano, con tu Clave SOL, uno por uno | Gratis | Pocas ventas al mes, sin tienda online |
| **Sistema de escritorio o en la nube con pantallas** (facturador, POS, ERP) | Una persona llena un formulario por venta | Desde unos S/49 al mes (por ejemplo, el plan de facturación de Rapifac, hasta 200 documentos) | Tiendas físicas, negocios sin desarrollador |
| **Librería open source** (por ejemplo, Greenter en PHP) | Tu código arma, firma y envía el XML | Gratis, pero pagas servidor y mantenimiento | Equipos técnicos que quieren control total |
| **API de un proveedor** | Tu sistema llama a un endpoint | Por plan o por comprobante | Tiendas online, apps y ERPs que emiten muchas ventas |

La pregunta clave no es solo el precio: es **quién mantiene la integración cuando SUNAT cambia una regla**. Con el portal, nadie, porque lo haces tú a mano. Con una librería, lo mantienes tú. Con una API, el proveedor actualiza su servicio y tu código casi no cambia.

Ejemplo concreto: desde el **1 de enero de 2027**, cada nota de crédito o de débito modifica **un solo comprobante** (RS 000048-2026/SUNAT, vigente según la RS 000143-2026/SUNAT). Si tu sistema hacía una nota para varias facturas, tienes que cambiarlo. Lo explicamos con código en la guía de notas de crédito a un solo comprobante.

## Los comprobantes que puedes emitir por API

### Boleta de venta electrónica
Para ventas a **consumidor final**, identificado con DNI o, en montos bajos, sin documento. Es el comprobante más común de una tienda online. La serie empieza con **B** (por ejemplo, `B001`). Tenemos un tutorial paso a paso: cómo emitir boletas electrónicas SUNAT desde tu tienda con una API (Node).

### Factura electrónica
Para ventas a **empresas o personas con RUC** que necesitan usar el crédito fiscal. La serie empieza con **F** (`F001`). El cliente se identifica con su RUC, y conviene validarlo antes de emitir: muchas APIs, incluida la nuestra, ofrecen consulta de RUC.

### Notas de crédito y de débito
- La **nota de crédito** reduce o anula el monto de un comprobante: devoluciones, descuentos posteriores a la venta o errores.
- La **nota de débito** lo aumenta: intereses, penalidades o ajustes al alza.

Las dos citan el comprobante que modifican y llevan un tipo de nota (catálogo 09 de SUNAT) y un motivo. **Desde 2027, una nota = un comprobante.**

### Resumen diario y comunicación de baja
- El **resumen diario** agrupa las boletas de un día. Sirve para informarlas y también para **anular** una boleta ya aceptada.
- La **comunicación de baja** se usa para anular **facturas** y sus notas.

Confundir estos dos caminos es un error común al integrar.

### Guía de remisión electrónica
Si despachas mercadería, también puedes emitir la guía de remisión (remitente o transportista) por API. Revisa si viene incluida en el plan.

## Beta frente a producción

SUNAT tiene un **entorno de pruebas (beta)** donde puedes enviar comprobantes que no tienen validez tributaria. Es donde se construye y se prueba la integración.

- **En beta** pruebas sin miedo: descuentos, varios ítems, clientes con y sin DNI, notas de crédito y anulaciones. Nada de eso cuenta ante SUNAT.
- **En producción** cada comprobante tiene validez tributaria y no se puede borrar: solo se anula por el camino correcto.

Recomendación práctica: no pases a producción hasta que **todos** los casos de tu tienda funcionen en beta y tu contador haya revisado una muestra de PDFs.

## Requisitos para emitir en producción

Lo que normalmente necesitas:

1. **RUC activo y habido**, y estar inscrito como emisor electrónico. Los RUC nuevos son emisores electrónicos desde que se inscriben.
2. **Certificado digital** para firmar los comprobantes. Algunos proveedores lo incluyen en el plan; en otros lo compras tú.
3. **Clave SOL** o credenciales de SUNAT de la empresa, según el modelo de envío del proveedor.
4. **Series** definidas para boletas, facturas y notas.

En Mathyu's APIs, la empresa se registra primero en beta y `GET /v1/sunat/companies` muestra **qué le falta para pasar a producción**. Las guías de remisión en producción usan las credenciales de API de SUNAT de tu empresa.

## OSE, PSE o API: qué es cada uno

Estos tres términos se mezclan mucho:

- **OSE (Operador de Servicios Electrónicos):** empresa autorizada por SUNAT para **validar** comprobantes en su nombre. Si emites por OSE, el comprobante se valida allí y no directamente en SUNAT.
- **PSE (Proveedor de Servicios Electrónicos):** empresa inscrita para **emitir** comprobantes por cuenta del contribuyente.
- **API de facturación:** una forma técnica de conectarte. Una API puede pertenecer a un OSE, a un PSE o a un servicio que envía los comprobantes con las credenciales de tu propia empresa.

Si tu empresa o tu contador exigen trabajar con un OSE o PSE autorizado, verifícalo en el padrón público de SUNAT, no en la publicidad del proveedor.

Para que quede claro: **Mathyu's APIs no es un OSE ni un PSE.** Es una API independiente que envía los comprobantes con las credenciales de tu empresa, hoy en beta.

## Cómo elegir un proveedor de facturación electrónica por API

### 1. Precio por comprobante, no solo por plan
Divide el precio mensual entre los comprobantes incluidos. Un plan de S/70 por 500 comprobantes cuesta S/0.14 cada uno; uno de S/20 por 1,000, S/0.02. Pregunta también **cuánto cuesta el excedente** y si el precio incluye IGV.

### 2. Modelo: OSE, PSE o envío con tus credenciales
Ninguno es "mejor" en abstracto. Elige según lo que te pida tu contador y según quién quieres que custodie el certificado.

### 3. Idempotencia
Si la red se corta justo después de enviar, ¿se emitió la boleta o no? Una API con **idempotencia** te deja reintentar con la misma clave (por ejemplo, el ID del pedido) sin duplicar el comprobante. Pregunta al proveedor cómo la implementa.

### 4. Multiempresa
Las agencias, los grupos con varias razones sociales y los desarrolladores que integran tiendas de clientes necesitan emitir para **varios RUC con una sola cuenta**. En Mathyu's APIs se eligen con la cabecera `x-ruc`, y los planes de pago no cobran extra por empresa.

### 5. Webhooks
Los webhooks avisan a tu sistema cuando algo cambia, sin que tengas que preguntar. En facturación son útiles para estados que no llegan en la respuesta inmediata. Revisa si existen para comprobantes y si vienen firmados. En Mathyu's APIs los webhooks firmados (`x-mathyu-signature`) están documentados para los envíos de Shalom y Olva. Mientras tanto, la respuesta de `POST /v1/sunat/documents` ya trae el estado, y `POST /v1/sunat/status` permite revisarlo después sin costo.

### 6. Documentación y entorno de pruebas
Antes de pagar, deberías poder leer la documentación completa y emitir en beta. Desconfía de un proveedor que no publica sus endpoints o que pide una reunión para mostrarte un ejemplo.

## Comparativa de precios públicos en Perú (consultada el 24/12/2026)

Solo incluimos precios publicados por cada empresa en su web. Los precios cambian: revisa la fuente antes de decidir. La columna "por comprobante" es nuestro cálculo (precio ÷ comprobantes incluidos).

| Proveedor | Plan con API o integración | Precio publicado | Comprobantes incluidos | Por comprobante | Notas | Fuente |
|---|---|---|---|---|---|---|
| **Nubefact** | Integración vía TXT-JSON (API REST) | S/70/mes con IGV (S/700 al año) | Hasta 500/mes | S/0.14 | Se presenta como OSE y PSE autorizado. Certificado digital incluido. Excedente a cotizar | [nubefact.com/precios](https://www.nubefact.com/precios) |
| **Rapifac** | Plan Integración – Facturación | S/65/mes con IGV | 500/mes | S/0.13 | Incluye "API Integración con otros sistemas". Pago anual con 2 meses de descuento | [rapifac.com](https://rapifac.com/) |
| **Emito** | Negocio | S/69/mes (la web no indica si incluye IGV) | No indicado | — | Incluye API REST. Tiene un plan gratis sin API | [emito.pe](https://emito.pe/) |
| **Siigo Nube** | Facturador | US$200/año sin IGV | No indicado | — | Software con pantallas; su web no menciona API | [siigo.com/pe](https://www.siigo.com/pe/) |
| **APIsPERU** | API de facturación (UBL 2.1) | Sin precio público (cotiza por WhatsApp) | — | — | Muy conocida entre desarrolladores | [apisperu.com](https://apisperu.com/) |
| **Greenter** (open source) | Librería PHP | Gratis | Sin límite | — | Tú montas el servidor, el certificado, la firma, los reintentos y el PDF | [github.com/thegreenter](https://github.com/thegreenter) |
| **Mathyu's APIs** (beta) | SUNAT API | Gratis: 20/mes · Básico S/20/mes · Pro S/59/mes · Empresarial S/149/mes | 20 · 1,000 · 5,000 · 20,000 | S/0.02 (Básico) | Beta de SUNAT sin costo. Varias empresas por cuenta. No es OSE ni PSE | [apis.mathyusolutions.com/pricing](https://apis.mathyusolutions.com/pricing) |

**Cómo leer la tabla:** cada opción resuelve un problema distinto. Nubefact ofrece de forma explícita un proveedor autorizado con certificado incluido. Greenter no cuesta nada si tu equipo quiere control total. Mathyu's APIs apunta a quien busca precio visible, beta gratis y varios RUC en una cuenta. Antes de decidir, emite en beta con dos proveedores.

## Cómo empezar en 15 minutos (beta)

1. **Crea tu API key gratis** en apis.mathyusolutions.com.
2. **Registra tu empresa** con `POST /v1/sunat/companies`. Queda en beta y ya puede emitir.
3. **Emite una boleta de prueba** con `POST /v1/sunat/documents`:

```bash
curl -X POST https://mathyu-apis-vzuxpxsama-rj.a.run.app/v1/sunat/documents \
  -H "x-api-key: $MATHYU_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "documento": "boleta",
    "serie": "B001",
    "cliente_tipo_de_documento": "1",
    "cliente_numero_de_documento": "12345678",
    "cliente_denominacion": "CLIENTE DE PRUEBA",
    "items": [{ "descripcion": "Polo", "cantidad": "2", "valor_unitario": "42.372881" }],
    "total": "100.00"
  }'
```

4. **Revisa el estado** en la respuesta (`payload.estado`) y guarda los enlaces al XML, al CDR y al PDF.
5. **Prueba tus casos difíciles** en beta: una factura con RUC, una nota de crédito, una anulación por resumen diario.

Todos los datos de este ejemplo son ficticios. `valor_unitario` va sin IGV: S/50 con IGV ÷ 1.18 = 42.372881.

## Sigue leyendo

- [Mathyu's APIs: envíos Shalom y Olva y comprobantes SUNAT en una sola cuenta](/es/apis/)
- [Tienda online en Perú con Yape, Plin y tarjeta](/es/tienda-online-peru/), lista para emitir boletas en cada venta.
- [Shopify Perú Listo](/es/shopify-peru/): Shopify con boleta electrónica SUNAT automática.

## Preguntas frecuentes

**¿Qué es la facturación electrónica por API?**
Es emitir boletas, facturas y notas desde tu propio sistema enviando los datos a un servicio que arma, firma y envía el comprobante a SUNAT, y te devuelve el XML, el CDR y el PDF.

**¿Puedo emitir facturas electrónicas gratis en Perú?**
Sí, a mano desde el portal de SUNAT (SEE-SOL). Para emitir por API sin pagar puedes usar una librería open source y mantenerla tú, o probar gratis en el entorno beta de un proveedor.

**¿Qué diferencia hay entre OSE y PSE?**
El OSE valida los comprobantes en nombre de SUNAT. El PSE los emite por cuenta del contribuyente. Una API es solo la forma técnica de conectarte y puede pertenecer a cualquiera de los dos o a un servicio que envía con las credenciales de tu empresa.

**¿Mathyu's APIs es un OSE o un PSE?**
No. Es una API independiente que envía los comprobantes con las credenciales de tu empresa, hoy en beta. No ofrecemos homologación ni certificación OSE/PSE.

**¿Necesito certificado digital para emitir por API?**
Para probar en beta, no. Para emitir comprobantes reales, sí.

**¿Cuánto cuesta emitir comprobantes por API en Perú?**
Según los precios públicos consultados el 24/12/2026, entre S/0.02 y S/0.14 por comprobante en los planes con API que publican precio y cantidad de comprobantes. Revisa siempre si el precio incluye IGV y cuánto cuesta el excedente.

## Empieza en beta hoy

Crea tu key gratis, registra tu empresa en beta y emite tu primera boleta de prueba en minutos:

👉 **[Prueba la SUNAT API gratis](https://apis.mathyusolutions.com/?utm_source=blog&utm_medium=article&utm_campaign=apis-lanzamiento&utm_content=pilar-facturacion-api)**

¿Prefieres que lo integremos nosotros en tu tienda o tu ERP? [Escríbenos por WhatsApp](https://wa.me/51994283802?text=Hola%20Mathyu%2C%20le%C3%AD%20la%20gu%C3%ADa%20de%20facturaci%C3%B3n%20electr%C3%B3nica%20por%20API).

*Mathyu's APIs es un servicio independiente de Mathyu's Solutions. No es la SUNAT ni representa al Estado peruano. Los precios de terceros se tomaron de sus webs públicas el 24/12/2026 y pueden cambiar. Las marcas mencionadas pertenecen a sus dueños.*
