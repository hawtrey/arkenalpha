begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

-- Ninguna tabla de public concede permisos a usuarios anónimos.
select is(
  (select count(*)::int from information_schema.role_table_grants
    where table_schema = 'public' and grantee = 'anon'),
  0, 'anon no tiene permisos sobre ninguna tabla de public'
);

-- Un objeto nuevo nace sin permisos para anon ni authenticated (hay que concederlos a mano).
create table public.zz_probe (id int);
create function public.zz_probe_fn() returns int language sql as 'select 1';

select ok(
  not has_table_privilege('anon', 'public.zz_probe', 'select')
    and not has_table_privilege('authenticated', 'public.zz_probe', 'select'),
  'una tabla nueva no concede nada a anon ni a authenticated'
);
select ok(
  not has_table_privilege('anon', 'public.zz_probe', 'insert,update,delete')
    and not has_table_privilege('authenticated', 'public.zz_probe', 'insert,update,delete'),
  'ni escritura'
);
select ok(
  not has_function_privilege('anon', 'public.zz_probe_fn()', 'execute')
    and not has_function_privilege('authenticated', 'public.zz_probe_fn()', 'execute'),
  'una función nueva no es ejecutable por anon ni authenticated'
);

-- Las funciones con privilegios elevados no se pueden llamar desde la API.
select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and p.proname <> 'zz_probe_fn'
      and (has_function_privilege('anon', p.oid, 'execute')
        or has_function_privilege('authenticated', p.oid, 'execute'))),
  0, 'ninguna función SECURITY DEFINER es ejecutable desde la API'
);
select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname <> 'zz_probe_fn'
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')),
  0, 'toda función de public fija su search_path'
);

-- Las tablas de datos de usuario tienen siempre la columna del dueño.
select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relname not in ('profiles', 'zz_probe')
      and not exists (select 1 from pg_attribute a
        where a.attrelid = c.oid and a.attname = 'user_id' and not a.attisdropped)),
  0, 'toda tabla de datos tiene user_id'
);
select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relname <> 'zz_probe'
      and not exists (select 1 from pg_policy pol where pol.polrelid = c.oid)),
  0, 'toda tabla con RLS tiene al menos una política'
);

select * from finish();
rollback;
