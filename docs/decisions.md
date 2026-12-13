# Decisiones y estado — La Condesa de Oaxaca V1

## B5 · Menu First (vigente)

Según la información comercial recibida, La Condesa de Oaxaca **no ofrece servicio a domicilio**. La V1 es un sitio informativo: la carta bilingüe tiene prioridad; Sobre La Condesa y Visítanos complementan la portada con información corroborada. El teléfono se presenta para consultas. Los precios históricos son muestras y los importes vigentes y la disponibilidad quedan por confirmar.

B5 sustituye las decisiones anteriores sobre Ordering First, modalidades, personalización, carrito, revisión y WhatsApp. Se retiran esas funciones, su configuración y sus rutas del sitio activo. `archive/b4.1-ordering` conserva la versión anterior en Git. Siguen vigentes el alcance local no indexable, Astro SSG, la identidad visual, inglés por defecto y español secundario.

Pendientes de revisión humana: aceptación visual y de textos, carta vigente, disponibilidad y permisos de marca e imágenes. La publicación se autoriza por separado.

## Registro histórico · B0

Las decisiones y pendientes de pedidos de este bloque quedaron sustituidos por B5.

**2026-12-11 · B0 documentado.** Objetivo comercial: demo presencial personalizada, propuesta de **USD 500** y una semana objetivo de desarrollo. B1 está pendiente de autorización; este bloque termina con investigación, dirección artística y documentación.

## Aprobado en el brief

| Tema | Decisión |
|---|---|
| Alcance | Página estática local-first, Ordering First; historia/contacto complementarios. Sin backend, base de datos, autenticación, autoadministración, panel ni pagos en línea. |
| Experiencia | Delivery destacado como solicitud de cotización sujeta a validación; pickup sin costo de envío; catálogo, personalización, carrito y revisión. Inglés por defecto, español secundario, USD. |
| Reglas de precio y canal | Sin tablas fijas/por código postal, mapas o APIs de repartidores, ni cálculo de impuestos sin datos. El restaurante confirma disponibilidad, impuestos, envío, importe final y tiempo estimado por WhatsApp cuando esté aprobado. La demo no manda pedidos reales. |
| Privacidad | No almacenar pedidos ni persistir datos personales. LocalStorage solo para carrito. |
| Arte | Herencia oaxaqueña; paleta Cream/Burgundy/Forest/Gold/Charcoal provisional aprobada; conservar Cormorant Garamond y DM Sans propuestos. Cambios a revisión humana. |
| Arquitectura | Astro SSG, TypeScript estricto, Tailwind CSS, CSS Custom Properties, catálogo JSON, Zod, LocalStorage, Lucide, Vitest, Playwright, npm y Git. Cloudflare Pages como opción futura, sin despliegue en B0. |

## Propuestas para revisar antes de B1

- Carta editorial con entrada compacta, modalidad sin bloquear exploración, destacados accionables y bolsa persistente; ver [dirección](design-direction.md).
- Demo aislada con vista previa local, sin enlace de WhatsApp ni campos personales reales. Candidatos con montos históricos rotulados «precio de muestra»; los que carecen de importe se muestran para explorar. El nombre se puede mostrar tipográficamente y se reservan fotos reales autorizadas para las posiciones principales.
- Un solo idioma visible a la vez. Acordar antes de publicar si se necesita una URL de idioma independiente; el cambio nunca pierde los artículos.
- Catálogo de 18 candidatos, con tlayuda, mole negro y Platillo Condesa liderando la carta. Los tres tableros y la transcripción no resuelven la vigencia de precios ni recetas: [inventario de contenido](content-inventory.md).

## Pendientes para la visita

| Validación | Evidencia que se necesita | A quién corresponde |
|---|---|---|
| Carta vigente | Carta completa fechada, precios/recargos, porciones, bebidas, días, horas, disponibilidad real, alérgenos y sustituciones. | Propietario y cocina |
| Contacto y pickup | Canal y número business que acepta pedidos, horario de respuesta, punto y reglas de recogida, festivos. Validar si teléfono publicado y WhatsApp son el mismo número. | Propietario y personal de atención |
| Delivery y confirmación | Si lo ofrecen; zonas, límites, cómo cotizan, quién responde, tiempos, costos, impuestos aplicables, confirmación y pago fuera de la web. | Propietario y operación |
| Identidad, fotos y relato | Logo maestro y permiso; fotos actuales y cesiones; historia y denominación aprobadas; autorización para el material de demo en la presentación. | Propietario y titulares de imágenes |
| Publicación futura | Titularidad/objetivo del dominio y cuentas; aprobación expresa para activar un canal real y publicar una URL. | Propietario y responsable del proyecto |

**Recomendación B1:** autorizar primero una demo local acotada. Priorizar validación presencial de la carta y del flujo; si todavía faltan datos o fotos, usar los estados sin importe, valores de muestra identificados y marcadores tipográficos previstos. Antes de cualquier operación pública, exigir carta vigente, reglas de atención, canal autorizado, permisos de marca y fotos. Ninguna de esas validaciones se deduce de B0.
