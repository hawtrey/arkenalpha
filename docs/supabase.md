# Supabase

Cuentas de usuario y base de datos. Todo cambio de la base es un fichero en
`supabase/migrations/`; no se edita a mano en la nube.

## En local

Requiere Docker en marcha.

```bash
pnpm db:start        # levanta Supabase
pnpm supabase status # direcciones y claves locales
pnpm db:test         # pruebas de seguridad (supabase/tests/)
pnpm db:stop
```

Copia `apps/web/.env.example` a `apps/web/.env.local` y rellena la URL y la clave publicable.
Sin esas variables la web funciona, con las cuentas desactivadas.

Las pruebas de extremo a extremo (`pnpm e2e`) leen esos correos del buzón local, así que
requieren Supabase en marcha.

Los correos de confirmación no salen a internet: se leen en http://127.0.0.1:54324.
Panel de la base: http://127.0.0.1:54323.

## Cambiar la base

```bash
pnpm supabase migration new nombre_del_cambio
# editar el SQL y añadir su prueba
pnpm db:reset && pnpm db:test && pnpm db:types
```

Toda tabla nueva lleva RLS activado, permisos explícitos y pruebas de que un usuario no accede a
lo de otro. `pnpm check` no ejecuta `db:test` porque necesita Docker: lánzalo tú.

Operaciones, copias de seguridad y fiabilidad: [supabase-operaciones.md](supabase-operaciones.md).

## Llevarlo a la nube (una vez)

1. Crear el proyecto en supabase.com, en una región europea.
2. `pnpm supabase login` y `pnpm supabase link --project-ref <ref>`.
3. En `supabase/config.jsonc`, poner en `site_url` y `additional_redirect_urls` la dirección
   publicada de la web (hoy apuntan a `localhost`).
4. `pnpm supabase db push` (migraciones) y `pnpm supabase config push` (ajustes de cuentas).
   Revisar lo que anuncian antes de confirmar.
5. En el alojamiento de la web, definir `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Antes de abrir al público

- Servidor de correo propio (SMTP): el incluido tiene un límite de envío muy bajo.
- Protección contra registros automáticos (CAPTCHA).
- Copias de seguridad según el plan contratado.
- Política de privacidad, baja de cuenta y cumplimiento del RGPD.

## Claves

La clave **publicable** puede ir en la web: lo que protege los datos es RLS. La clave
**secreta** (`service_role`) y la contraseña de la base no van nunca en el repositorio,
en la web ni en un chat.
