# La Condesa de Oaxaca V1

- Trabajar localmente. Las fases requieren autorización por separado; consultar [avance](docs/progress.md) antes de cambiar el alcance.
- Leer la [especificación técnica](docs/specification.md). B0 es el respaldo de [datos](docs/content-inventory.md), [fuentes](docs/research.md), [licencias](docs/asset-inventory.md), [diseño](docs/design-direction.md) y [decisiones de producto](docs/decisions.md).
- Mantener Astro estático, TypeScript estricto, npm y el lockfile. No añadir un framework de cliente para componentes estáticos.
- Conservar paridad inglés/español; contenido propio de producto en `src/data` con evidencia. Los precios desconocidos son `null`; los históricos son muestras. No completar atributos comerciales sin respaldo.
- La demo es local y no indexable: sin pedido real, sin almacenamiento de pedidos o datos personales y sin enlace de WhatsApp. Cualquier publicación o cambio de modo requiere aprobación explícita.
- Respetar procedencia y licencias de recursos; mantener atribución visible para fotografías ilustrativas y pedir permiso antes de usar imágenes del negocio.
- Validación de cierre: `npm run check`, `npm run test`, `npm run build`; comprobar en local únicamente las rutas y el alcance de la fase.
