# Cómo se trabaja

## Primera vez

Requisitos: Node 24 y pnpm 11.

```bash
pnpm install
pnpm dev
```

## Comandos

| Comando             | Qué hace                                                         |
| ------------------- | ---------------------------------------------------------------- |
| `pnpm dev`          | Arranca la web en local                                          |
| `pnpm build`        | Genera la versión de producción                                  |
| `pnpm test`         | Ejecuta las pruebas                                              |
| `pnpm lint`         | Revisa formato, lint y límites entre carpetas                    |
| `pnpm knip`         | Busca ficheros, exports y dependencias sin usar                  |
| `pnpm e2e`          | Pruebas y capturas en Chrome real contra Supabase local (Docker) |
| `pnpm check`        | Todo lo anterior: es lo que ejecuta GitHub                       |
| `pnpm gen <nombre>` | Crea un paquete en `packages/`                                   |
| `pnpm ship`         | Desde tu rama: comprueba, sube, abre el PR y lo une a `main`     |
| `pnpm brand`        | Rehace el banner del README con el S&P 500 real del último año   |

## Flujo

1. Rama desde `main`: `feat/...`, `fix/...`, `chore/...`.
2. Commits `<type>: <descripción>`: feat, fix, refactor, docs, test, chore, perf.
3. `pnpm ship`: pull request y unión a `main`, solo con las comprobaciones en verde.

`main` está protegida en GitHub: no admite push directo, push forzado ni borrado; todo entra por pull request.

## Comprobaciones automáticas

- **Al hacer commit:** Biome sobre los ficheros preparados y formato del mensaje.
- **Al subir:** `pnpm check`.
- **En GitHub:** en manual por ahora (ver `.github/workflows/ci.yml`).
