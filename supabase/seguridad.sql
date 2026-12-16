-- Seguridad aplicada en Supabase (proyecto sgf-gastos), 2026-12-16.
-- Sólo los usuarios listados en public.usuarios_permitidos pueden leer o
-- modificar datos. Para dar acceso a alguien nuevo:
--   insert into public.usuarios_permitidos (user_id)
--   select id from auth.users where email = 'correo@ejemplo.com';

create table if not exists public.usuarios_permitidos (
  user_id uuid primary key references auth.users(id) on delete cascade,
  creado_en timestamptz not null default now()
);
alter table public.usuarios_permitidos enable row level security;
revoke all on table public.usuarios_permitidos from anon, authenticated;
grant select on table public.usuarios_permitidos to authenticated;
create policy "Cada usuario ve su propio permiso" on public.usuarios_permitidos
  for select to authenticated using (user_id = (select auth.uid()));

create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create or replace function privado.es_usuario_permitido()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.usuarios_permitidos where user_id = (select auth.uid()));
$$;
revoke all on function privado.es_usuario_permitido() from public, anon;
grant execute on function privado.es_usuario_permitido() to authenticated;

-- Se eliminaron las políticas de acceso anónimo/público de estas tablas.
revoke all on table public.movimientos from anon;
revoke all on table public.comercios from anon;
revoke all on table public.gastos from anon;

create policy "Solo usuarios permitidos" on public.movimientos for all to authenticated
  using ((select privado.es_usuario_permitido())) with check ((select privado.es_usuario_permitido()));
create policy "Solo usuarios permitidos" on public.comercios for all to authenticated
  using ((select privado.es_usuario_permitido())) with check ((select privado.es_usuario_permitido()));
create policy "Solo usuarios permitidos" on public.gastos for all to authenticated
  using ((select privado.es_usuario_permitido())) with check ((select privado.es_usuario_permitido()));
