-- La Fonda El Potrillo: solo el administrador puede cambiar el menú.
-- Antes bastaba con tener cualquier cuenta en el proyecto. Ahora la cuenta debe estar en la lista de administradores.
--
-- 1. Cambia CORREO_DEL_ADMINISTRADOR (abajo) por el correo con el que se entra a admin.html.
-- 2. Pega todo en Supabase → SQL Editor → New query → Run.
-- Si el correo no existe, sale un error y no se cambia nada.
-- Para agregar otro administrador: créalo en Authentication → Users y corre esto otra vez con su correo.

begin;

create table if not exists public.administradores (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.administradores enable row level security;
revoke all on public.administradores from anon, authenticated;
grant select on public.administradores to authenticated;

-- Cada cuenta solo puede ver si ella misma es administradora.
drop policy if exists "ver mi permiso" on public.administradores;
create policy "ver mi permiso" on public.administradores
  for select to authenticated using (user_id = (select auth.uid()));

do $$
declare
  correo text := 'CORREO_DEL_ADMINISTRADOR';
begin
  insert into public.administradores (user_id)
    select id from auth.users where lower(email) = lower(trim(correo))
    on conflict do nothing;
  if not exists (select 1 from public.administradores a join auth.users u on u.id = a.user_id
                 where lower(u.email) = lower(trim(correo))) then
    raise exception 'No existe ninguna cuenta con el correo %. No se cambió nada.', correo;
  end if;
end $$;

drop policy if exists "admin edita" on public.menu_dia;
create policy "admin edita" on public.menu_dia
  for update to authenticated
  using (exists (select 1 from public.administradores where user_id = (select auth.uid())))
  with check (exists (select 1 from public.administradores where user_id = (select auth.uid())));

commit;

-- Comprobación: aquí debe salir solo el correo del administrador.
select u.email as administrador from public.administradores a join auth.users u on u.id = a.user_id;
