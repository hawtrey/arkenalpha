# Arquitectura

## Repositorio

```
apps/web/        la web
assets/brand/    logo original
docs/            documentación y decisiones
scripts/         utilidades del repositorio
supabase/        base de datos: configuración, migraciones y pruebas
packages/        código compartido (aún no existe)
```

## Dentro de la web

```
apps/web/src/
  app/             arranque, composición y sus pruebas
  features/        una carpeta por funcionalidad
  components/ui/   piezas genéricas (shadcn)
  lib/             utilidades sin interfaz
```

Dependencias en un solo sentido: `app` → `features` → `components` y `lib`.

- Una funcionalidad no importa de otra. Dentro de la suya usa rutas `./`, sin subir con `../`.
- Una funcionalidad es plana o solo importa hacia abajo: una subcarpeta no puede subir a su padre.
- `components` y `lib` no importan de `features` ni de `app`.
- Una aplicación no importa de otra; lo común pasa a `packages/` cuando lo usa la segunda.

Lo comprueba Biome (`noRestrictedImports` y `noImportCycles` en `biome.json`), salvo la regla
entre aplicaciones, que habrá que añadir cuando exista la segunda. `pnpm gen` crea solo paquetes.

## Logo

`assets/brand/` guarda el original en blanco y negro. La web usa sus propias versiones con la
paleta del sitio: `apps/web/public/logo.svg` (completo) y `favicon.svg` (solo la cara).
