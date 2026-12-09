# 0002. Supabase en local y en la nube

Fecha: 2026-12-09. Estado: aceptada.

## Contexto

Hacen falta cuentas de usuario y una base de datos donde cada persona vea solo lo suyo.

## Decisión

Supabase, con el entorno local como referencia, cambios por migraciones y seguridad por filas
probada con pgTAP. Solo existe la tabla `profiles`; las demás se crean cuando haya una
funcionalidad que las use.

Descartado: configurar a mano en la nube (sin historial ni pruebas) y despliegue automático
(GitHub Actions está bloqueado por facturación).

## Consecuencias

Desarrollar con cuentas requiere Docker. La nube se actualiza a mano.
