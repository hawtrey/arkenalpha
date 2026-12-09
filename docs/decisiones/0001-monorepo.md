# 0001. Monorepo con comprobaciones automáticas

Fecha: 2026-12-09. Estado: aceptada.

## Contexto

El proyecto debe crecer sin reorganizarse y mantenerse ordenado sin depender de la memoria.

## Decisión

pnpm workspaces y Turborepo; Biome para formato, lint y límites; Vitest; Knip; Lefthook y
commitlint; GitHub Actions y Dependabot.

Descartado:

- **dependency-cruiser:** no soporta TypeScript 7 y daba verde sin analizar ningún fichero.
- **`turbo gen`:** su menú interactivo no se podía saltar ni probar; lo sustituye
  `scripts/new-package.mjs`.

## Consecuencias

Más configuración en la raíz. Turborepo aporta poco mientras haya una sola aplicación.
