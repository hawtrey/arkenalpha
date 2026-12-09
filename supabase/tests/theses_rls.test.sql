begin;
create extension if not exists pgtap with schema extensions;
select plan(23);

insert into auth.users (id, email) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'ana@example.test'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'bea@example.test');

-- Guardia general: ninguna tabla de public puede quedar sin RLS.
select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'todas las tablas de public tienen RLS'
);

-- Una tesis de Ana y los datos de Bea, creados como administrador.
insert into public.theses (id, user_id, symbol, title, body, exit_conditions)
  values ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'NVDA',
          'Demanda de chips', 'Crece', 'Caen los márgenes');
insert into public.theses (id, user_id, symbol, title)
  values ('bbbbbbbb-0000-0000-0000-000000000001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'AMD', 'Tesis de Bea');
insert into public.proposals (id, thesis_id, user_id, action, rationale) values
  ('bbbbbbbb-0000-0000-0000-0000000000a1', 'bbbbbbbb-0000-0000-0000-000000000001',
   'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Reducir un 20 %', 'Prueba'),
  ('bbbbbbbb-0000-0000-0000-0000000000a2', 'bbbbbbbb-0000-0000-0000-000000000001',
   'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Vender', 'Prueba');

-- A partir de aquí actúa Ana.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated"}', true);

select lives_ok(
  $$ insert into public.theses (symbol, title) values ('AMD', 'Creada por Ana') $$,
  'Ana crea una tesis sin indicar su user_id'
);
select is(
  (select user_id from public.theses where title = 'Creada por Ana'),
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid, 'el user_id se asigna solo'
);
select is((select count(*)::int from public.theses), 2, 'Ana solo ve sus tesis');
select throws_ok(
  $$ insert into public.theses (user_id, symbol, title)
     values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'TSLA', 'A nombre de Bea') $$,
  '42501', null, 'no puede crear tesis a nombre de otro'
);
select throws_ok(
  $$ update public.theses set user_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$,
  '42501', null, 'no puede traspasar una tesis'
);
select throws_ok(
  $$ insert into public.theses (symbol, title) values ('mal símbolo', 'x') $$,
  '23514', null, 'rechaza símbolos inválidos'
);

update public.theses set body = 'Crece más' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select is(
  (select count(*)::int from public.thesis_revisions), 3,
  'cada alta o cambio de texto deja una revisión'
);
select throws_ok(
  $$ insert into public.thesis_revisions (thesis_id, user_id, body)
     values ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'falsa') $$,
  '42501', null, 'las revisiones no se escriben a mano'
);
select throws_ok($$ delete from public.thesis_revisions $$, '42501', null, 'las revisiones no se borran');

select lives_ok(
  $$ insert into public.thesis_events (thesis_id, kind, message)
     values ('aaaaaaaa-0000-0000-0000-000000000001', 'note', 'Reviso en marzo') $$,
  'Ana añade una nota a su tesis'
);
select throws_ok(
  $$ insert into public.thesis_events (thesis_id, kind, message)
     values ('aaaaaaaa-0000-0000-0000-000000000001', 'agent', 'suplantación') $$,
  '42501', null, 'solo se escriben notas; el resto lo escribe el sistema'
);
select throws_ok(
  $$ insert into public.thesis_events (thesis_id, kind, message)
     values ('bbbbbbbb-0000-0000-0000-000000000001', 'note', 'en tesis ajena') $$,
  '23503', null, 'no puede anotar en la tesis de otro'
);
select is((select count(*)::int from public.proposals), 0, 'no ve propuestas ajenas');
select throws_ok(
  $$ insert into public.proposals (thesis_id, action, rationale)
     values ('aaaaaaaa-0000-0000-0000-000000000001', 'Comprar', 'x') $$,
  '42501', null, 'las propuestas las crea el sistema, no el usuario'
);

-- Bea ve y decide lo suyo; Ana no puede tocarlo.
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","role":"authenticated"}', true);
select is((select count(*)::int from public.theses), 1, 'Bea solo ve su tesis');
select lives_ok(
  $$ update public.proposals set status = 'approved' where id = 'bbbbbbbb-0000-0000-0000-0000000000a1' $$,
  'Bea aprueba su propuesta'
);
select isnt(
  (select decided_at from public.proposals where id = 'bbbbbbbb-0000-0000-0000-0000000000a1'),
  null, 'al decidir se anota la fecha'
);
update public.proposals set status = 'rejected' where id = 'bbbbbbbb-0000-0000-0000-0000000000a1';
select is(
  (select status::text from public.proposals where id = 'bbbbbbbb-0000-0000-0000-0000000000a1'),
  'approved', 'una propuesta decidida no se puede cambiar'
);
select throws_ok(
  $$ update public.proposals set status = 'expired' where id = 'bbbbbbbb-0000-0000-0000-0000000000a2' $$,
  '42501', null, 'el usuario no puede caducar propuestas'
);

-- Sin sesión no se ve nada.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok('select * from public.theses', '42501', null, 'sin sesión no se lee nada');

-- Al borrar la cuenta desaparece todo lo suyo.
reset role;
delete from auth.users where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
select is(
  (select count(*)::int from public.theses where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  0, 'borrar la cuenta borra sus tesis'
);
select is(
  (select count(*)::int from public.thesis_revisions where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  0, 'y su historial'
);

select * from finish();
rollback;
