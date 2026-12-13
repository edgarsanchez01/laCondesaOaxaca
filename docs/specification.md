# Especificación técnica — B5 Menu First

Producto y contenido parten de la [dirección visual](design-direction.md), las [decisiones](decisions.md), el [catálogo de investigación](content-inventory.md), las [fuentes](research.md) y el [inventario de recursos](asset-inventory.md). B5 sustituye el alcance Ordering First por una web informativa. Según la información comercial recibida, el restaurante no ofrece delivery. El historial B0–B4.1 consta en [avance](progress.md) y la implementación anterior se conserva en Git (`archive/b4.1-ordering`).

## Contratos técnicos

| Archivo o área | Contrato |
|---|---|
| `astro.config.mjs`, `tsconfig.json` | Astro SSG, rutas con barra final, TS estricto y Tailwind 4 mediante Vite. Servidor atado a loopback. La carta se entrega en HTML y CSS y funciona sin hidratación; TypeScript nativo añade la búsqueda y el diálogo cuando hay JavaScript. |
| `src/data/site.json` | Datos públicos corroborados, moneda USD, inglés por defecto y demo no indexable. La dirección y el teléfono se presentan en la sección Visítanos; la llamada es para información. |
| `src/data/categories.json`, `src/data/catalog.json` | IDs estables, textos EN/ES, relación con categorías, 18 candidatos y evidencia B0 por ID de fuente. `verification` describe el origen (carta histórica, editorial o reseña), no disponibilidad actual. |
| `src/lib/schemas.ts`, `src/lib/data.ts` | Zod valida en la entrada al render estático. Precios etiquetados `sample`, en centavos positivos y con fuente enlazada al producto; desconocido o ambiguo = `null`. Tlayuda usa $21.99 de S9, no el precio de la foto de pizarra. Taco y chilaquiles se conservan sin precio único; revisar variantes antes de fijarlo. |
| `src/lib/i18n.ts` y `src/pages` | Cuatro rutas estáticas: portada `/` y `/es/`, carta `/menu/` y `/es/menu/`. El cambio de idioma conserva la superficie equivalente. About y Visit son anclas de la portada. |
| `src/layouts` y `src/components` | `BaseLayout` comparte metadatos, cabecera y pie. `MenuPreview` y `MenuItem` renderizan el mismo catálogo en portada y carta; el CTA de portada salta y enfoca el encabezado. Las categorías usan anclas. La búsqueda coteja nombres y glosas EN/ES sin distinguir mayúsculas ni acentos, cuenta solo filas únicas y se limpia al saltar a una categoría. |
| `src/components/MenuItem.astro` y `ProductDetail.astro` | Las fichas muestran nombre, glosa, fotografía ilustrativa cuando existe y precio de muestra o pendiente de confirmación. Con JavaScript se abre el diálogo nativo; Escape o el botón de cierre devuelven el foco al disparador. |
| `src/styles/global.css`, `src/styles/menu.css` | Paleta aprobada, navegación y carta mobile-first, categorías persistentes, foco visible y ficha centrada en escritorio y anclada abajo en móvil. Se respeta `prefers-reduced-motion`. |
| `public/robots.txt`, `BaseLayout` | `Disallow: /` y `noindex, nofollow` por página. Son medidas para robots, no control de acceso. El build debe permanecer local. |
| `tests/foundation.test.ts`, `tests/menu-search.test.ts`, `tests/e2e/menu.spec.ts` | Vitest cubre contratos del catálogo y búsqueda; Playwright prueba el build local: rutas e idioma, anchos 320/390/1366 px, navegación, detalle, visita y catálogo sin JavaScript. |

## Retiro del alcance de pedidos

La versión activa no incluye formularios de pedido, almacenamiento de carrito ni canales de pedido. Las rutas antiguas se retiraron sin redirecciones: la demo era local y los recorridos vigentes enlazan a la carta. No se migra ni se modifica el almacenamiento del navegador de versiones anteriores.

## Procedencia de recursos introducidos en B1

- **Foto ilustrativa de tlayuda**: © N. Saum (`Nsaum75`, crédito solicitado por la fuente: `n.saum@yahoo.com.mx`), [Tlayuda con chorizo en Oaxaca.jpg](https://commons.wikimedia.org/wiki/File:Tlayuda_con_chorizo_en_Oaxaca.jpg), 29-05-2010. Se distribuye bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); variantes locales reducidas y convertidas a WebP, con recorte de presentación y atribución visible. La escena es de Oaxaca, México, y no representa un platillo fotografiado en el restaurante de Long Beach. Los derivados de la foto conservan su licencia.
- **Fuentes**: Cormorant Garamond Variable y DM Sans Variable, WOFF2 servidos desde el mismo origen mediante Fontsource; licencias OFL 1.1 correspondientes en `public/licenses/`. **Iconos**: adaptador Astro nativo de Lucide, con avisos ISC/MIT de su paquete en el mismo directorio.
- **Marca de prueba**: composición tipográfica y favicon de inicial, sin atribuirlos al sistema gráfico oficial del restaurante.

## Recursos visuales de B4

`src/data/dish-photos.ts` asocia las fotos ilustrativas verificadas a los IDs de producto y centraliza textos alternativos y créditos. [Inventario y licencias](asset-inventory.md#fotografía-ilustrativa-de-b4).
