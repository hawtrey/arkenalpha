# ArkenAlpha

Monorepo pnpm + Turborepo. La web está en `apps/web` (React, Vite, Tailwind).

## Normas

- `pnpm check` en verde antes de dar algo por terminado.
- En la raíz solo van configuración y documentación del repositorio.
- Cada aplicación en `apps/`; lo compartido, en `packages/` (créalo con `pnpm gen <nombre>`).
- Las pruebas manuales y los temporales no se guardan en el repositorio.
- Dentro de una aplicación: `app` → `features` → `components` y `lib`, nunca al revés.
- Cambios de base de datos solo por migraciones, con RLS y sus pruebas (`docs/supabase.md`).
- Lo que se prueba en el navegador se escribe como prueba de Playwright (`apps/web/e2e/`, `pnpm e2e`), no a mano.
- Commits `<type>: <descripción>` (feat, fix, refactor, docs, test, chore, perf).

Detalle en [CONTRIBUTING.md](CONTRIBUTING.md) y [docs/arquitectura.md](docs/arquitectura.md).
