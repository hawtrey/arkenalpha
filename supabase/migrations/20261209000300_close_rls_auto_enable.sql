-- Supabase crea public.rls_auto_enable() en la nube al activar "RLS automático en tablas nuevas".
-- El disparador la sigue usando, pero no debe poder llamarse desde la API (/rest/v1/rpc).
-- En local no existe, por eso es condicional.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
