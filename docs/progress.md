# Avance de La Condesa de Oaxaca V1

- 2026-12-12: Se alineó la fila inferior de las tarjetas del catálogo con y sin foto. Verificación focalizada en escritorio y móvil: alineación, tamaño estable al alternar Agregar y el selector, y foco por teclado.

- [x] B0 aprobado: consultar [investigación](research.md), [contenido](content-inventory.md), [recursos](asset-inventory.md), [dirección visual](design-direction.md) y [decisiones](decisions.md).
- [x] B1: fundación local, catálogo validado y superficie visual EN/ES en Astro SSG.
- [x] B1: `npm run check` sin diagnósticos, `npm run test` con 16 pruebas aprobadas y `npm run build` con dos rutas estáticas.
- [x] B1: `/` y `/es/` respondieron 200 en Chromium, a 390 y 1366 px. Comprobados idioma, salto al menú por teclado, navegación, imagen local, primer destacado dentro del viewport y ausencia de desborde. Se comprobó la navegación con JavaScript bloqueado; no hubo solicitudes a terceros durante la carga de la demo.

- [x] B2: portada Ordering First y carta interactiva compartida en `/`, `/es/`, `/menu/` y `/es/menu/`; 18 productos, cinco categorías, búsqueda bilingüe y ficha accesible. Modalidades y precios siguen siendo de muestra.
- [x] B2: `npm run check` sin diagnósticos, `npm run test` con 19 pruebas aprobadas y `npm run build` con cuatro rutas estáticas.
- [x] B2: Playwright, 8 pruebas aprobadas en Chromium móvil y escritorio. Rutas EN/ES a 320, 390 y 1366 px, navegación por categorías, búsqueda, foco y cierre del detalle, y catálogo consultable sin JavaScript. Revisión visual de portada y detalle con la fotografía local; sin solicitudes de terceros en las páginas revisadas.

**B2 cerrado el 2026-12-12.** Se reutiliza la única [foto ilustrativa con licencia](specification.md#procedencia-de-recursos-introducidos-en-b1). El catálogo no incluye variantes respaldadas. Los precios y la disponibilidad actuales siguen por confirmar; consultar el [inventario de contenido](content-inventory.md#datos-que-debe-entregar-el-negocio).

- [x] B3: carrito compartido EN/ES, persistencia versionada y reconciliación con el catálogo. El flujo funciona en la página actual si el navegador bloquea LocalStorage.
- [x] B3: checkout de muestra en `/checkout/` y `/es/checkout/`, con domicilio o recogida, campos ficticios validados, comanda local y copia explícita. Sin envío a WhatsApp ni persistencia de datos de contacto.
- [x] B3: `npm run check` sin diagnósticos, `npm run test` con 38 pruebas aprobadas y `npm run build` con seis rutas estáticas.
- [x] B3: Playwright con 18 pruebas aprobadas en Chromium móvil y escritorio, incluidas 10 del flujo de pedido. Verificados recarga, cambio de idioma, edición, las dos modalidades, portapapeles, almacenamiento bloqueado, alternativa sin JavaScript y ausencia de solicitudes externas durante el pedido.

**B3 cerrado el 2026-12-12.** La demo permanece local y no indexable. B4 requiere autorización independiente.

## B4 — Rediseño comercial

- [x] Implementación local autorizada: portada gastronómica móvil y de escritorio, destacados y catálogo con agregado directo y cantidades sincronizadas. Los productos sin precio siguen siendo de consulta.
- [x] Detalle con cantidad e importe en la acción inferior; carrito lateral o móvil con lista desplazable, resumen inferior y acceso persistente en el catálogo móvil.
- [x] Checkout con domicilio o recogida sin preselección, datos ficticios condicionales y revisión visual. La acción de WhatsApp abre exclusivamente una vista previa local con consulta y copia de la comanda.
- [x] `npm run check` sin diagnósticos, Vitest 38/38, build de seis rutas y Playwright 18/18. Comparación antes/después y revisión del build en Chromium a 320, 390 y 1366 px: seis rutas HTTP 200, sin desborde horizontal ni solicitudes externas durante el recorrido. Probados teclado, persistencia, idioma, ambas modalidades, almacenamiento bloqueado y carta sin JavaScript.
- [x] [Créditos y licencias](asset-inventory.md#fotografía-ilustrativa-de-b4): tlayuda existente y mole negro incorporado; Platillo Condesa sin fotografía equivalente autorizada.

**B4 aprobado como base de B4.1.** Sin publicación ni pedidos reales.

## B4.1 — Pulido final y WhatsApp de prueba

- [x] Checkout bilingüe más compacto, con resumen equilibrado en escritorio y pie discreto. En la carta, precios y controles se alinean entre fichas con y sin foto. Se conserva la portada aprobada.
- [x] `demo` sigue siendo el modo predeterminado y no navega fuera del sitio. `test` se habilita con configuración local ignorada por Git y abre WhatsApp directamente desde la revisión; la consulta y copia de la comanda son opcionales. El mensaje de prueba queda marcado, el carrito se conserva y el envío es manual. `live` permanece deshabilitado.
- [x] `npm run check` sin diagnósticos, build estático de seis rutas, 11 pruebas unitarias focalizadas y 20 casos Playwright de carta y pedido en Chromium. La apertura automatizada de WhatsApp se interceptó con un destinatario ficticio. Checkout comprobado de 320 a 1366 px sin desborde ni acciones cubiertas. El destinatario autorizado está ausente de los archivos versionables.

**B4.1 implementado y verificado localmente el 2026-12-12.** Pendiente de prueba manual en WhatsApp. El build de pruebas no se publica; número oficial y condiciones comerciales siguen por confirmar.

## B5 — Menu First

Según la información comercial recibida, el restaurante no ofrece servicio a domicilio. B5 sustituye Ordering First por una web informativa local y no indexable. Los pendientes de pedidos del historial dejan de aplicar; `archive/b4.1-ordering` conserva B4.1.

- [x] Portada compacta con carta prioritaria y secciones Sobre La Condesa y Visítanos. Las cuatro rutas EN/ES comparten los 18 platillos, cinco categorías, búsqueda, detalles y créditos.
- [x] Retiro del flujo de pedidos, sus rutas y configuración. Dirección y teléfono corroborados se muestran para visita y consultas.
- [x] `npm run check` sin diagnósticos, Vitest 15/15, build de cuatro rutas y Playwright 12/12 sobre la vista previa estática. Verificados 320, 390 y 1366 px, teclado, idioma, búsqueda, categorías y carta sin JavaScript. Revisión visual de portada y carta en escritorio y móvil; auditoría de enlaces, créditos, licencias y ausencia de artefactos de pedidos en el build.
- Pendiente de revisión humana: aceptación visual y de textos, precios y disponibilidad actuales y permisos para fotos propias antes de una eventual publicación.

**B5 implementado y verificado localmente el 2026-12-13.**
