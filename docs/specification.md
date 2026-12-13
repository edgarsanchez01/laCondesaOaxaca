# Especificación técnica — B1 a B4.1

Producto y contenido parten de [dirección B0](design-direction.md), [decisiones](decisions.md), [catálogo de investigación](content-inventory.md), [fuentes](research.md) e [inventario de recursos](asset-inventory.md). B4 rediseña la experiencia comercial de la demo local; el flujo operativo real queda reservado.

## Contratos técnicos

| Archivo o área | Contrato |
|---|---|
| `astro.config.mjs`, `tsconfig.json` | Astro SSG, rutas con barra final, TS estricto y Tailwind 4 mediante Vite. Servidor atado a loopback. La carta se entrega en HTML y CSS y funciona sin hidratación; TypeScript nativo añade la búsqueda y el diálogo cuando hay JavaScript. |
| `src/data/site.json` | Datos públicos corroborados y configuración predeterminada de demo: cotización manual para delivery, pickup sin cargo de envío y ambas modalidades ilustrativas. Pedidos reales, recopilación de datos personales e indexación desactivados. No hay horario publicado. |
| `src/data/categories.json`, `src/data/catalog.json` | IDs estables, textos EN/ES, relación con categorías, 18 candidatos y evidencia B0 por ID de fuente. `verification` describe el origen (carta histórica, editorial o reseña), no disponibilidad actual. |
| `src/lib/schemas.ts`, `src/lib/data.ts` | Zod valida en la entrada al render estático. Precios etiquetados `sample`, en centavos positivos y con fuente enlazada al producto; desconocido o ambiguo = `null`. Tlayuda usa $21.99 de S9, no el precio de la foto de pizarra. Taco y chilaquiles se conservan sin precio único; revisar variantes antes de fijarlo. |
| Modificadores | El esquema admite solo grupos `demo` con etiquetas bilingües, límites coherentes, opciones únicas y recargos en centavos no negativos. El catálogo no configura ningún modificador; la prueba usa una muestra sintética sin datos de cocina. |
| `src/lib/i18n.ts` y `src/pages` | Diccionarios EN/ES de forma idéntica, con selección por ruta. Portada `/` y `/es/`, carta `/menu/` y `/es/menu/`, y checkout `/checkout/` y `/es/checkout/`. El cambio de idioma conserva la superficie y, si hay almacenamiento disponible, el carrito. |
| `src/layouts` y `src/components` | `BaseLayout` comparte metadatos, cabecera y pie. `MenuPreview` y `MenuItem` renderizan el mismo catálogo en portada y carta; su CTA salta y enfoca el encabezado. Las categorías usan anclas. La búsqueda coteja nombres y glosas EN/ES sin distinguir mayúsculas ni acentos, cuenta solo filas únicas y se limpia al saltar a una categoría. |
| `src/components/MenuItem.astro` y `ProductDetail.astro` | Los artículos con precio de muestra y sin modificadores se agregan directamente con el carrito existente. Cantidad y acciones se sincronizan entre destacado, catálogo y carrito. El diálogo nativo incluye fotos disponibles, cantidad e importe en la acción inferior. Los productos sin precio son de consulta; el catálogo vigente no tiene modificadores. |
| `src/styles/global.css`, `src/styles/menu.css`, `src/styles/order.css` | Paleta A, tokens y estilos mobile-first; categorías persistentes, foco visible, ficha centrada en escritorio y anclada abajo en móvil. El carrito es lateral en escritorio y un panel amplio en móvil, con lista desplazable y resumen inferior. En el catálogo móvil, la barra fija muestra cantidad y subtotal. Se respeta `prefers-reduced-motion`. |
| `public/robots.txt`, `BaseLayout` | `Disallow: /` y `noindex, nofollow` por página. Son medidas para robots, no control de acceso. El build debe permanecer local. |
| `tests/foundation.test.ts`, `tests/menu-search.test.ts`, `tests/e2e/menu.spec.ts` | Vitest cubre contratos del catálogo y búsqueda; Playwright cubre rutas, responsive, filtro, categorías, detalle y alternativa sin JavaScript. |

## Carrito y pedido de muestra (B3–B4.1)

- `src/lib/cart.ts` conserva bajo `la-condesa.cart` un objeto `{ version: 1, lines }` con ID, cantidad y, cuando exista, selección válida por ID. Fusiona equivalentes y limita a 20 unidades por producto. Restaura con el catálogo vigente; descarta registros incompatibles, limita excedentes y calcula todos los importes en centavos USD. Nombres y precios no se guardan. `src/lib/browser-cart.ts` vuelve a leer al recibir cambios de almacenamiento y el carrito consulta la última copia guardada antes de editar.
- `src/components/CartDialog.astro` y `CartSummary.astro` reutilizan el mismo estado entre cabecera, barra móvil y revisión. Si el navegador bloquea LocalStorage, se puede finalizar la demo en la página actual con el mismo formulario; al cambiar de página, idioma o recargar, el estado en memoria se pierde. Sin JavaScript se conserva la consulta de la carta.
- `src/components/CheckoutContent.astro` y `src/lib/checkout.ts` validan la modalidad elegida explícitamente y los datos ficticios. Domicilio requiere dirección y admite indicaciones; recogida admite notas y no tiene cargo de envío. En móvil el orden es modalidad, datos, resumen y acción. El envío a domicilio, los impuestos y el total definitivo no se calculan. Los campos se mantienen solo en la página y no se agregan a las URL ni al almacenamiento.
- La revisión visual muestra modalidad, datos normalizados, partidas y pendientes. `src/lib/order-message.ts` resuelve el canal y genera la comanda. `demo` es el valor predeterminado y solo muestra la comanda en un diálogo local. `test` exige `ORDER_MODE=test` y `ORDER_TEST_WHATSAPP_NUMBER` con un número internacional autorizado, solo dígitos, en `.env.local` excluido de Git. `live` está reservado y no genera enlace.
- En `test`, la revisión abre directamente `wa.me` en otra pestaña, con la comanda encabezada por «PEDIDO DE PRUEBA — NO PREPARAR». Consultar y copiar siguen disponibles como acción secundaria. Editar invalida el enlace y la comanda; abrir WhatsApp conserva el carrito y el envío del mensaje es manual. El build de pruebas contiene el destinatario y debe permanecer local.
- Verificaciones focalizadas: `tests/cart.test.ts`, `tests/checkout.test.ts`, `tests/order-message.test.ts` y `tests/e2e/order.spec.ts`.

## Procedencia de recursos introducidos en B1

- **Foto ilustrativa de tlayuda**: © N. Saum (`Nsaum75`, crédito solicitado por la fuente: `n.saum@yahoo.com.mx`), [Tlayuda con chorizo en Oaxaca.jpg](https://commons.wikimedia.org/wiki/File:Tlayuda_con_chorizo_en_Oaxaca.jpg), 29-05-2010. Se distribuye bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); variantes locales reducidas y convertidas a WebP, con recorte de presentación y atribución visible. La escena es de Oaxaca, México, y no representa un platillo fotografiado en el restaurante de Long Beach. Los derivados de la foto conservan su licencia.
- **Fuentes**: Cormorant Garamond Variable y DM Sans Variable, WOFF2 servidos desde el mismo origen mediante Fontsource; licencias OFL 1.1 correspondientes en `public/licenses/`. **Iconos**: adaptador Astro nativo de Lucide, con avisos ISC/MIT de su paquete en el mismo directorio.
- **Marca de prueba**: composición tipográfica y favicon de inicial, sin atribuirlos al sistema gráfico oficial del restaurante.

## Recursos visuales de B4

`src/data/dish-photos.ts` asocia las fotos ilustrativas verificadas a los IDs de producto y centraliza textos alternativos y créditos. [Inventario y licencias](asset-inventory.md#fotografía-ilustrativa-de-b4).
