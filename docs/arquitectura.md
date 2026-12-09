# Arquitectura

## Repositorio

```
apps/web/        la web
assets/brand/    logo, avatar e imágenes del README
docs/            documentación y decisiones
scripts/         utilidades del repositorio
supabase/        base de datos: configuración, migraciones y pruebas
packages/        código compartido (aún no existe)
```

## Dentro de la web

```
apps/web/
  src/app/                arranque, composición y sus pruebas
  src/features/           una carpeta por funcionalidad
  src/components/ui/      piezas genéricas (shadcn)
  src/components/market/  gráfico de mercado
  src/lib/                utilidades sin interfaz
  config/                 datos que se toman de fuera al compilar (S&P 500, última versión)
  scripts/brand/          genera las imágenes de marca (pnpm brand)
  e2e/                    pruebas en navegador (pnpm e2e)
```

Dependencias en un solo sentido: `app` → `features` → `components` y `lib`.

- Una funcionalidad no importa de otra. Dentro de la suya usa rutas `./`, sin subir con `../`.
- Una funcionalidad es plana o solo importa hacia abajo: una subcarpeta no puede subir a su padre.
- `components` y `lib` no importan de `features` ni de `app`.
- Una aplicación no importa de otra; lo común pasa a `packages/` cuando lo usa la segunda.

Lo comprueba Biome (`noRestrictedImports` y `noImportCycles` en `biome.json`), salvo la regla
entre aplicaciones, que habrá que añadir cuando exista la segunda. `pnpm gen` crea solo paquetes.

## Logo e imágenes

`assets/brand/` guarda el logo original en blanco y negro. La web usa sus propias versiones con la
paleta del sitio: `apps/web/public/logo.svg` (completo) y `favicon.svg` (solo la cara).

`pnpm brand` genera con el S&P 500 real el banner del README (`assets/brand/banner.svg`), el
esquema de uso (`como-funciona.svg`) y la imagen al compartir la web (`apps/web/public/og.png`).
