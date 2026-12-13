# La Condesa de Oaxaca V1

Demo local de La Condesa de Oaxaca en Long Beach. B2 ofrece una portada comercial y una carta bilingüe con búsqueda, categorías y detalle de platillos. El sitio no acepta pedidos.

## Inicio local

Requiere Node.js 22.23.4+ de la rama 22, 24.x o 26+, y npm.

```sh
npm ci
npm run dev
```

Abrir la portada en [inglés](http://127.0.0.1:4321/) o [español](http://127.0.0.1:4321/es/), o ir directamente a la carta en [inglés](http://127.0.0.1:4321/menu/) o [español](http://127.0.0.1:4321/es/menu/). El servidor escucha únicamente en loopback por defecto.

```sh
npm run check
npm run test
npm run build
npm run preview
```

`preview` sirve el build estático local; `dist/` no se versiona. Para las pruebas de navegador, instalar Chromium con `npx playwright install chromium --only-shell` y ejecutar `npx playwright test` con el puerto 4321 libre.

- [Especificación B1 y B2](docs/specification.md)
- [Estado y pendientes](docs/progress.md)
- [Decisiones de producto de B0](docs/decisions.md)
