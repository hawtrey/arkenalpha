-- Defensa en profundidad: aunque alguien se olvide de revocar permisos, un objeto nuevo
-- nunca queda accesible desde la API pública (anon y authenticated) sin concederlo a mano.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated;
alter default privileges for role postgres
  revoke execute on functions from public;
