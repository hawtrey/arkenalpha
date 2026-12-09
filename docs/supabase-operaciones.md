# Supabase: operaciones y fiabilidad

Proyecto de producción: **ArkenAlpha**, región Frankfurt (`eu-central-1`). Se gestiona solo con
la CLI, desde la raíz del repositorio. Complementa a [supabase.md](supabase.md).

## Principios

- La base de datos es código: todo cambio es una migración en `supabase/migrations/`.
- Las migraciones solo avanzan. Un error se corrige con otra migración, no editando la anterior.
- Toda tabla lleva RLS, permisos explícitos y pruebas de aislamiento entre usuarios.
- Producción se toca solo desde un `main` verificado y con confirmación de una persona.

## Antes de cada cambio

```bash
pnpm db:verify    # reinicia la base local, ejecuta las pruebas, el lint y regenera los tipos
pnpm check        # y toda la web
pnpm e2e          # cuentas de extremo a extremo
```

## Llevar un cambio a producción

1. Rama, cambios y pruebas en verde; unir a `main`.
2. `pnpm db:backup` (copia previa).
3. Ensayo: `pnpm supabase db push --remote --dry-run` y `pnpm supabase config push` sin
   confirmar. Revisar lo que anuncian.
4. Aplicar: `pnpm supabase db push --remote` y confirmar.
5. `pnpm supabase db advisors --remote`: no debe haber avisos de seguridad.

Estado verificado el 2026-12-09: 4 migraciones aplicadas, analizador remoto sin avisos, conexiones a la
base con SSL obligatorio y todas las tablas cerradas para usuarios anónimos.

`config push` solo envía lo declarado en `supabase/config.jsonc`. Los valores propios de
producción viven en `remotes.production`; lo demás es configuración de desarrollo.

## Copias de seguridad y restauración

`pnpm db:backup` genera en `supabase/backups/` (ignorado por git) tres ficheros con la fecha:
roles, esquema y datos. Guárdalos fuera del equipo (cifrados): contienen datos de usuarios.

Restaurar en una base vacía, en este orden: roles, esquema y datos, con `psql` y la cadena de
conexión del proyecto de destino. Ensáyalo en local al menos una vez antes de necesitarlo:

```bash
pnpm db:stop && pnpm db:start
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f <fecha>-roles.sql
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f <fecha>-esquema.sql
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f <fecha>-datos.sql
```

## Marcha atrás

- **Migración errónea sin datos afectados:** nueva migración que la deshaga.
- **Datos dañados:** restaurar la copia previa y revisar qué falló antes de repetir.

## Seguridad aplicada

- Seguridad por filas y permisos explícitos en toda tabla, con pruebas (`supabase/tests/`).
- Un objeto nuevo nace sin permisos para `anon` ni `authenticated` (migración `hardening`).
- Las funciones con privilegios elevados no se pueden llamar desde la API y fijan su `search_path`.
- La API solo expone el esquema `public` (GraphQL cerrado).
- Cuentas: contraseña de 10 o más con letras y números, confirmación de correo, cambio de
  contraseña con sesión reciente, enlaces de 30 minutos y flujo PKCE.
- Cabeceras de seguridad en `apps/web/public/_headers` (CSP, HSTS, etc.).
- `pnpm audit:deps` revisa las dependencias en busca de vulnerabilidades conocidas.

## Problemas conocidos

- **`pnpm db:start` falla con "postgrest ... not found" tras enlazar el proyecto:** la CLI
  copia a `supabase/.temp/` las versiones del proyecto remoto. Borrar `supabase/.temp/rest-version`
  (es una caché local, ignorada por git).

## Límites del plan gratuito (verificar los vigentes antes de lanzar)

- 500 MB de base de datos y 5 GB de tráfico saliente por proyecto; dos proyectos gratuitos.
- Los proyectos gratuitos **pueden pausarse por inactividad**; los de una organización de pago no.
- La documentación consultada no indica copias diarias ni recuperación a un instante (PITR)
  para este plan: no contar con ellas y hacer `pnpm db:backup` con regularidad.
- El correo incluido en Supabase tiene un límite de envío bajo y no es para producción.

## Antes de abrir al público

| Tema           | Acción                                                                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Disponibilidad | Plan de pago para evitar pausas y tener copias gestionadas                                                                                                                                      |
| Correo         | SMTP propio y dominio verificado; después declarar las plantillas de `supabase/templates/` en `remotes.production.auth.email.template` (el plan gratuito con el correo por defecto las rechaza) |
| Abuso          | CAPTCHA en el registro y límites de intentos                                                                                                                                                    |
| Contraseñas    | Activar la protección contra contraseñas filtradas si el plan la ofrece                                                                                                                         |
| Dirección      | Hecho con la URL de `workers.dev`; cambiarla al comprar un dominio propio                                                                                                                       |
| Vigilancia     | Sentry en la web y una comprobación externa de disponibilidad                                                                                                                                   |
| Legal          | Política de privacidad, baja de cuenta y RGPD                                                                                                                                                   |

## Acceso con Google y GitHub

Callback de ambas apps OAuth: `https://ctowwbhzhsdlupwsxbig.supabase.co/auth/v1/callback`.
Los identificadores y secretos viven solo en `supabase/.env` (ignorado por git) y se leen con
`env(...)` en `remotes.production.auth.external`. Variables: `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`,
`..._GOOGLE_SECRET`, `..._GITHUB_CLIENT_ID` y `..._GITHUB_SECRET`. Después, `config push` como siempre.

## Claves

La clave **publicable** va en la web. La clave **secreta** (`service_role`), la contraseña de la
base y los tokens de acceso no se guardan en el repositorio ni se comparten por chat.
