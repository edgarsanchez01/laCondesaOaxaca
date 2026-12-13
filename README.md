# La Condesa de Oaxaca V1

Demo comercial no oficial, local y no indexable, de La Condesa de Oaxaca en Long Beach. Cada idioma reúne la portada, la carta completa, Nuestra esencia y Visítanos en una sola página. La carta contiene 18 platillos en cinco categorías, con búsqueda bilingüe y fichas de detalle; el catálogo se puede consultar sin JavaScript. Según la información comercial recibida, el restaurante no ofrece servicio a domicilio.

## Inicio local

Requiere Node.js 22.23.4+ de la rama 22, 24.x o 26+, y npm.

```sh
npm ci
npm run dev
```

Abrir la portada en [inglés](http://127.0.0.1:4321/) o [español](http://127.0.0.1:4321/es/). Los enlaces de QR en [inglés](http://127.0.0.1:4321/menu/) y [español](http://127.0.0.1:4321/es/menu/) redirigen directamente a `#menu` en la portada correspondiente. El servidor escucha únicamente en loopback por defecto.

```sh
npm run check
npm run test
npm run build
npm run preview
```

`preview` sirve el build estático local; `dist/` no se versiona. Para las pruebas de navegador, instalar Chromium con `npx playwright install chromium --only-shell` y, después del build y con el puerto 4321 libre, ejecutar `npx playwright test tests/e2e/menu.spec.ts`. Playwright inicia su propia vista previa.

Los precios históricos están identificados como muestras y los importes desconocidos quedan por confirmar. El alcance activo es exclusivamente informativo. El flujo anterior de pedidos se conserva en `archive/b4.1-ordering`.

- [Especificación B7](docs/specification.md)
- [Estado y pendientes](docs/progress.md)
- [Decisiones de producto e historial](docs/decisions.md)
