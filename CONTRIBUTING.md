# Cómo se trabaja

## Primera vez

Requisitos: Node 24 y pnpm 11.

```bash
pnpm install
pnpm dev
```

## Comandos

| Comando             | Qué hace                                                          |
| ------------------- | ----------------------------------------------------------------- |
| `pnpm dev`          | Arranca la web en local                                           |
| `pnpm build`        | Genera la versión de producción                                   |
| `pnpm test`         | Ejecuta las pruebas                                               |
| `pnpm lint`         | Revisa formato, lint y límites entre carpetas                     |
| `pnpm knip`         | Busca ficheros, exports y dependencias sin usar                   |
| `pnpm e2e`          | Pruebas y capturas en Chrome real contra Supabase local (Docker)  |
| `pnpm check`        | Todo lo anterior: es lo que ejecuta GitHub                        |
| `pnpm gen <nombre>` | Crea un paquete en `packages/`                                    |
| `pnpm ship`         | Desde tu rama: comprueba, sube y abre el PR con fusión automática |
| `pnpm brand`        | Rehace el banner y la imagen para compartir con el S&P 500 real   |
| `pnpm estado`       | Tareas del tablero y PR abiertos (Claude lo lee al empezar)       |

## Flujo

1. Elige una issue del [tablero](https://github.com/users/hawtrey/projects/3) y crea la rama desde `main`: `feat/...`, `fix/...`, `chore/...`.
2. Commits `<type>: <descripción>`: feat, fix, refactor, docs, test, chore, perf.
3. `pnpm ship`: pull request con fusión automática; GitHub lo une a `main` cuando CI pasa. Pon `Closes #<issue>` en el PR y la tarjeta pasa sola a «Done».

`main` está protegida en GitHub: no admite push directo, push forzado ni borrado; todo entra por pull request y con CI en verde.

## Comprobaciones automáticas

- **Al hacer commit:** Biome sobre los ficheros preparados y formato del mensaje.
- **Al subir:** `pnpm check`.
- **En GitHub:** `pnpm check` en cada PR y en cada push a `main`; es obligatorio para fusionar.
- **Dependabot:** las actualizaciones menores y de parche se fusionan solas si CI pasa.
- **Claude:** revisa cada PR y responde a `@claude` en issues y PR.
