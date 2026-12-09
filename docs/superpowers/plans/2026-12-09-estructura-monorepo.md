# Estructura monorepo: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** convertir el repositorio en un monorepo ordenado, con comprobaciones automáticas.

**Architecture:** pnpm workspaces y Turborepo en la raíz; la web en `apps/web`, organizada por funcionalidades. `pnpm check` es la única puerta, en local y en GitHub Actions.

**Tech Stack:** Node 24, pnpm 11.25.0, Turborepo, Biome, TypeScript, Vitest, Knip, dependency-cruiser, Lefthook, commitlint.

**Spec:** `docs/superpowers/specs/2026-12-09-estructura-monorepo-design.md`

## Global Constraints

- La web se ve y funciona igual que antes; no cambia diseño ni contenido.
- Una sola herramienta para cada trabajo.
- Sin carpetas vacías: no crear `apps/desktop`, `apps/api` ni `packages/`.
- Mover con `git mv` para conservar el historial.
- Commits `<type>: <descripción>`; types: feat, fix, refactor, docs, test, chore, perf.
- Dependencias en su última versión estable, instaladas con `pnpm add` (no escribir versiones a mano).
- Trabajar en la rama `refactor/monorepo`. Windows: no abrir navegadores para verificar.

## Review Focus

- Clon limpio: `pnpm install --frozen-lockfile && pnpm check` pasa sin `dist` ni cachés previas.
- Fin de línea en Windows: tras `.gitattributes`, `git status` queda limpio y Biome no marca CRLF.
- Ruta de `README.md` al logo: apunta a `apps/web/public/logo.svg` y el fichero existe.
- Caché de Turborepo: cambiar un fichero de `apps/web/src` invalida `build` y `test`.
- Commits automáticos de Dependabot (`chore: ...`) cumplen commitlint.

---

### Task 1: Monorepo y movimiento de ficheros

**Files:**

- Move: `web/` → `apps/web/`; `design/logo.{svg,png}` → `assets/brand/`
- Create: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.gitattributes`, `.nvmrc`
- Modify: `README.md` (ruta del logo), `.gitignore` (añadir `.turbo/`)
- Delete: `ruff.toml`; en `.vscode/extensions.json`, quitar `charliermarsh.ruff` y `ms-python.python`

**Interfaces:**

- Produces: paquete `arkenalpha-web` en `apps/web`; scripts de raíz `dev`, `build`, `test`, `typecheck` que delegan en `turbo run <tarea>`.

- [ ] **Step 1:** `git switch -c refactor/monorepo`
- [ ] **Step 2:** mover con `git mv`; borrar `apps/web/node_modules` y `apps/web/dist`; mover `apps/web/pnpm-lock.yaml` a la raíz.
- [ ] **Step 3:** raíz `package.json`: `name: "arkenalpha"`, `private: true`, `license: "UNLICENSED"`, `packageManager: "pnpm@11.25.0"`, `engines.node: ">=24"`. `pnpm-workspace.yaml`: `apps/*` y `packages/*`. `.nvmrc`: `24`. `.gitattributes`: `* text=auto eol=lf` y `*.png binary`.
- [ ] **Step 4:** `turbo.json`: `build` (outputs `dist/**`), `test`, `typecheck`, `dev` (`cache: false`, `persistent: true`). En `apps/web/package.json` añadir `"typecheck": "tsc -b"`. `pnpm add -Dw turbo`.
- [ ] **Step 5:** Run `pnpm install && pnpm typecheck && pnpm build`. Expected: ambas tareas `successful`; existen `apps/web/dist/logo.svg` y `favicon.svg`.
- [ ] **Step 6:** `git add --renormalize . && git add -A && git commit -m "refactor: convertir en monorepo"`. Incluye `docs/`.

### Task 2: Biome como única herramienta de formato y lint

**Files:**

- Modify: `biome.json`, `package.json`, `apps/web/package.json`
- Delete: `apps/web/.oxlintrc.json`

**Interfaces:**

- Produces: script raíz `lint` = `biome check .`

- [ ] **Step 1:** `pnpm add -Dw @biomejs/biome`; `pnpm --filter arkenalpha-web remove oxlint`; quitar el script `lint` de la web.
- [ ] **Step 2:** en `biome.json` añadir `$schema` local, excluir `dist` y `.turbo`, y activar las reglas equivalentes a las de oxlint: `correctness/useHookAtTopLevel` como error y `style/useComponentExportOnlyModules` como aviso.
- [ ] **Step 3:** `pnpm biome check --write .`, corregir a mano lo que quede. Run `pnpm lint`. Expected: 0 errores.
- [ ] **Step 4:** `pnpm build` en verde. Commit `chore: biome como único linter y formateador`.

### Task 3: Organización por funcionalidades, pruebas y límites

**Files:**

- Move: `apps/web/src/components/landing/*` → `apps/web/src/features/landing/`; `src/App.tsx`, `src/main.tsx` → `src/app/`
- Modify: `apps/web/index.html` (script a `/src/app/main.tsx`), `apps/web/vite.config.ts`, imports
- Create: `apps/web/src/app/App.test.tsx`, `.dependency-cruiser.cjs`, `knip.json`
- Delete: `apps/web/src/components/motion.tsx` (sin ningún import)

**Interfaces:**

- Produces: scripts raíz `test`, `boundaries` = `depcruise apps --config .dependency-cruiser.cjs`, `knip`, y `check` = `biome check . && turbo run typecheck test build && pnpm boundaries && pnpm knip`.

- [ ] **Step 1: prueba antes de mover**

```tsx
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App";

test("la portada muestra el titular, la marca y el pie", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Cada tesis es una rama.");
  expect(screen.getByRole("link", { name: "ArkenAlpha" })).toBeDefined();
  expect(screen.getByRole("contentinfo").textContent).toContain("no asesoramiento financiero");
});
```

- [ ] **Step 2:** `pnpm --filter arkenalpha-web add -D vitest jsdom @testing-library/react @testing-library/dom`; `test: "vitest run"`; entorno `jsdom` en la config. Si `motion` necesita `IntersectionObserver` o `matchMedia`, definir los dobles en `src/app/test-setup.ts`.
- [ ] **Step 3:** mover ficheros y actualizar imports. Run `pnpm test`. Expected: 1 passed.
- [ ] **Step 4:** reglas de dependency-cruiser, todas `severity: "error"`: `no-circular`; `feature-aislada` (`features/<a>` no importa `features/<b>`); `ui-y-lib-sin-capas-superiores` (`components` y `lib` no importan `features` ni `app`); `features-sin-app`; `app-sin-otra-app` (`apps/<a>` no importa `apps/<b>`). Resolver el alias `@/` con `tsConfig: apps/web/tsconfig.app.json`.
- [ ] **Step 5: comprobar que la regla muerde:** crear temporalmente `features/prueba/x.ts` que importe de `features/landing`; run `pnpm boundaries`. Expected: FAIL `feature-aislada`. Borrarlo; expected: PASS.
- [ ] **Step 6:** `knip.json` con workspaces `.` y `apps/web`; ignorar solo `src/components/ui/**` y `src/lib/utils.ts` (piezas de shadcn). Quitar las dependencias que Knip marque como sin usar, comprobando antes que no se usen desde CSS (`tw-animate-css`, `shadcn`, fuentes `@fontsource-variable/*` se usan en `index.css`: ignorarlas si las marca).
- [ ] **Step 7:** Run `pnpm check`. Expected: todo en verde. Commit `refactor: organizar por funcionalidades y añadir pruebas y límites`.

### Task 4: Comprobaciones en cada commit y en GitHub

**Files:**

- Create: `lefthook.yml`, `commitlint.config.js`, `.github/workflows/ci.yml`, `.github/dependabot.yml`, `.github/pull_request_template.md`
- Modify: `package.json`

**Interfaces:**

- Consumes: `pnpm check` (Task 3).

- [ ] **Step 1:** `pnpm add -Dw lefthook @commitlint/cli @commitlint/config-conventional`; `prepare: "lefthook install"`. Si pnpm bloquea el script de instalación de lefthook, permitirlo en `pnpm-workspace.yaml`.
- [ ] **Step 2:** `lefthook.yml`: `pre-commit` = Biome sobre ficheros preparados con `stage_fixed: true`; `commit-msg` = `pnpm commitlint --edit {1}`; `pre-push` = `pnpm check`. commitlint: extiende `config-conventional` con `type-enum` limitado a los 7 types.
- [ ] **Step 3:** Run `echo "cambios varios" | pnpm commitlint` → FAIL. Run `echo "chore: prueba" | pnpm commitlint` → PASS.
- [ ] **Step 4:** `ci.yml`: en `pull_request` y `push` a `main`; checkout, `pnpm/action-setup`, `setup-node` con `.nvmrc` y caché pnpm, `pnpm install --frozen-lockfile`, `pnpm check`; `permissions: contents: read`.
- [ ] **Step 5:** `dependabot.yml`: `npm` y `github-actions`, semanal, agrupado, prefijo `chore`. Plantilla de PR: qué cambia, por qué, cómo se ha probado.
- [ ] **Step 6:** Commit `chore: comprobaciones automáticas en commits y GitHub`.

### Task 5: Generador, documentación y entrega

**Files:**

- Create: `turbo/generators/config.ts`, `turbo/generators/templates/`, `CLAUDE.md`, `CONTRIBUTING.md`, `docs/arquitectura.md`, `docs/decisiones/0001-monorepo.md`
- Modify: `README.md`, `package.json` (`gen: "turbo gen"`), `.vscode/extensions.json`

- [ ] **Step 1:** generador `paquete`: pide nombre en kebab-case y crea `packages/<nombre>` con `package.json` (scripts `typecheck`, `test`), `tsconfig.json` y `src/index.ts`. Las aplicaciones se añaden cuando se sepa su tecnología.
- [ ] **Step 2:** probar `pnpm gen paquete --args prueba`, run `pnpm install && pnpm typecheck` → PASS; borrar `packages/` y restaurar el lockfile.
- [ ] **Step 3:** escribir los documentos con las normas de la sección "Normas" y "Cómo crece" del diseño. `README.md`: añadir requisitos y comandos (`pnpm install`, `pnpm dev`, `pnpm check`).
- [ ] **Step 4:** Run `rm -rf node_modules apps/web/node_modules apps/web/dist .turbo && pnpm install --frozen-lockfile && pnpm check`. Expected: PASS. `git status` limpio tras el commit `docs: guía de trabajo y arquitectura`.
- [ ] **Step 5:** `git push -u origin refactor/monorepo && gh pr create`; `gh pr checks --watch` → verde. **Unir a `main` solo con el visto bueno de Ivan.**
