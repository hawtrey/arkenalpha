begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'bea@example.test');

select is(
  (select count(*)::int from public.profiles where id::text like '11111111%' or id::text like '22222222%'),
  2, 'cada usuario nuevo recibe su perfil'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'profiles tiene RLS activado'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select results_eq(
  'select id from public.profiles',
  $$ values ('11111111-1111-1111-1111-111111111111'::uuid) $$,
  'un usuario solo lee su perfil'
);
select lives_ok(
  $$ update public.profiles set display_name = 'Ana' $$,
  'puede cambiar su nombre'
);
update public.profiles set display_name = 'intruso'
  where id = '22222222-2222-2222-2222-222222222222';
select throws_ok(
  $$ insert into public.profiles (id) values (gen_random_uuid()) $$,
  '42501', null, 'no puede crear perfiles a mano'
);
select throws_ok(
  $$ delete from public.profiles $$,
  '42501', null, 'no puede borrar perfiles'
);
select throws_ok(
  $$ update public.profiles set created_at = now() $$,
  '42501', null, 'no puede cambiar columnas protegidas'
);

reset role;
select is(
  (select display_name from public.profiles where id = '22222222-2222-2222-2222-222222222222'),
  null, 'no puede modificar el perfil de otro'
);

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok(
  'select * from public.profiles',
  '42501', null, 'sin sesión no se lee nada'
);

select * from finish();
rollback;
