# Diseño: monorepo ordenado y con comprobaciones automáticas

## Para qué

La raíz del proyecto tiene que estar siempre ordenada y limpia, con nivel profesional.
Las normas deben comprobarse solas, no depender de acordarse.

## Objetivos

- Monorepo preparado para más de una aplicación.
- Una sola herramienta para cada trabajo.
- Ningún commit ni subida con errores de formato, lint, tipos, build o ficheros sin usar.
- La web se ve y funciona igual que antes.
- Que pueda crecer mucho sin reorganizar: cada cosa tiene un sitio fijo.

## Fuera de alcance

- Crear la app de Windows o un backend.
- Cambiar el diseño o el contenido de la web.
- Despliegue y publicación de versiones.

## No es aceptable

- Carpetas vacías "para el futuro".
- Dos herramientas que hagan lo mismo.
- Ficheros sueltos nuevos en la raíz sin motivo.

## Alternativas

| Opción                                     | A cambio                                          | Resultado                                |
| ------------------------------------------ | ------------------------------------------------- | ---------------------------------------- |
| A. Básico: un linter y normas escritas     | Nada impide saltarse las normas                   | Descartada                               |
| B. Automatizado sobre la estructura actual | Habría que mover la web al añadir otra aplicación | Descartada                               |
| C. Monorepo con comprobaciones             | Más configuración                                 | **Elegida**: se pidió lo más profesional |

## Estructura final

```
.github/
  workflows/ci.yml
  dependabot.yml
.vscode/
apps/
  web/                 antes web/
assets/
  brand/               antes design/ (logo.svg, logo.png)
docs/
.editorconfig
.gitattributes
.gitignore
.nvmrc
CLAUDE.md
CONTRIBUTING.md
LICENSE
README.md
biome.json
commitlint.config.js
knip.json
lefthook.yml
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
turbo.json
```

`apps/desktop`, `apps/api` y `packages/` se crean cuando tengan contenido real.

## Cómo crece

Dentro de cada aplicación, el código se agrupa por funcionalidad, no por tipo de fichero:

```
apps/web/src/
  app/                 arranque y composición
  features/
    landing/           antes components/landing/
  components/ui/       piezas genéricas
  lib/                 utilidades sin interfaz
```

Dependencias permitidas, en un solo sentido: `app` → `features` → `components` y `lib`.

- Una funcionalidad no importa de otra; lo común baja a `components` o `lib`.
- Una aplicación no importa de otra; lo común pasa a `packages/`.
- Algo se mueve a `packages/` cuando lo usa una segunda aplicación, no antes.

Estas reglas las comprueba Biome (ver `docs/decisiones/0001-monorepo.md`). Las aplicaciones y paquetes nuevos se
crean con `pnpm gen` (`scripts/new-package.mjs`), para que todos salgan con la misma forma.

## Documentación

```
docs/
  arquitectura.md      qué hay y cómo se conecta
  decisiones/          una nota corta por cada decisión importante
CONTRIBUTING.md        cómo se trabaja: ramas, commits y comprobaciones
.github/pull_request_template.md
```

Cada cambio va en una rama y entra en `main` con un pull request en verde.

## Herramientas

| Trabajo                          | Herramienta                                           |
| -------------------------------- | ----------------------------------------------------- |
| Espacios de trabajo              | pnpm workspaces                                       |
| Ejecutar tareas con caché        | Turborepo                                             |
| Formato y lint                   | Biome (sustituye a oxlint)                            |
| Tipos                            | `tsc`                                                 |
| Pruebas                          | Vitest, con una prueba de que la portada se renderiza |
| Ficheros y dependencias sin usar | Knip                                                  |
| Límites entre partes del código  | dependency-cruiser                                    |
| Crear aplicaciones y paquetes    | `turbo gen`                                           |
| Comprobaciones antes de commit   | Lefthook                                              |
| Formato de mensajes de commit    | commitlint (`<type>: <descripción>`)                  |
| Comprobaciones en GitHub         | GitHub Actions                                        |
| Actualizar dependencias          | Dependabot, semanal y agrupado                        |

## Comandos

Desde la raíz: `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm check`.
`pnpm check` ejecuta lint, tipos, límites, pruebas, build y Knip: es lo mismo que corre GitHub.

## Cuándo se comprueba

- **Antes de cada commit:** Biome sobre los ficheros cambiados.
- **Al escribir el mensaje:** commitlint.
- **Antes de cada subida y en GitHub:** `pnpm check`.

## Normas (en `CLAUDE.md`)

- En la raíz solo van configuración y documentación del repositorio.
- Cada aplicación en `apps/`; lo compartido, en `packages/`.
- Las pruebas y temporales no se guardan en el repositorio.
- `pnpm check` en verde antes de dar algo por terminado.

## Decisiones propias, para revisar

- `ruff.toml` y las recomendaciones de Python de VS Code se quitan hasta que haya código Python.
- Sin protección de la rama `main`: en un repositorio privado requiere un plan de pago de GitHub.
- La migración va en una rama aparte y se une a `main` cuando todo pase.

## Cómo se da por terminado

- `pnpm check` pasa en local y en GitHub Actions.
- Un commit con mensaje mal formado se rechaza.
- Una importación entre funcionalidades hace fallar `pnpm check`.
- La web generada contiene el mismo contenido y el logo.
- El historial de los ficheros movidos se conserva (`git mv`).

## Lo decide quien lo implemente

Versiones concretas (las estables actuales) y detalles de cada fichero de configuración.
