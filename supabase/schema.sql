-- La Fonda El Potrillo: base de datos del menú entre semana.
-- Pegar completo en Supabase → SQL Editor → New query → Run.

create table if not exists public.menu_dia (
  id int primary key default 1 check (id = 1),   -- una sola fila: el almuerzo de hoy
  activo boolean not null default true,           -- false = "hoy no hay almuerzo del día"
  titulo text not null default 'Almuerzo del día',
  precio int not null default 0 check (precio >= 0),
  incluye text not null default '',
  nota text not null default '',
  grupos jsonb not null default '[]'::jsonb,      -- [{"nombre":"Sopa","opciones":["Mute","Consomé"]}, ...]
  especiales jsonb not null default '[]'::jsonb,  -- [{"nombre":"Mojarra frita","detalle":"...","precio":32000}, ...]
  carta jsonb not null default '[]'::jsonb,       -- carta del domingo: [{"s":"Platos","items":[{"id":"..","n":"..","d":"..","p":32000}]}]
  actualizado timestamptz not null default now()
);

-- Para proyectos creados antes de agregar la carta:
alter table public.menu_dia add column if not exists carta jsonb not null default '[]'::jsonb;

-- Hora en que se publicó el almuerzo (la página lo oculta a las 5 pm, hora Colombia):
alter table public.menu_dia add column if not exists almuerzo_actualizado timestamptz;

-- Noticias que salen en una ventana al abrir la página:
alter table public.menu_dia add column if not exists noticias jsonb not null default '[]'::jsonb;

insert into public.menu_dia (id) values (1) on conflict (id) do nothing;

alter table public.menu_dia enable row level security;

-- Permisos de tabla (los proyectos nuevos de Supabase no los dan solos).
grant select on public.menu_dia to anon, authenticated;
grant update on public.menu_dia to authenticated;

-- Cualquiera (clientes sin cuenta) puede leer el menú.
drop policy if exists "menu publico" on public.menu_dia;
create policy "menu publico" on public.menu_dia
  for select to anon, authenticated using (true);

-- Solo usuarios con sesión iniciada (el administrador) pueden cambiarlo.
drop policy if exists "admin edita" on public.menu_dia;
create policy "admin edita" on public.menu_dia
  for update to authenticated using (true) with check (true);

create or replace function public.menu_dia_touch() returns trigger
language plpgsql as $$ begin new.actualizado := now(); return new; end $$;
drop trigger if exists menu_dia_touch on public.menu_dia;
create trigger menu_dia_touch before update on public.menu_dia
  for each row execute function public.menu_dia_touch();
