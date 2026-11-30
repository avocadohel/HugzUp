-- =====================================================================
-- HugzUp · Esquema inicial de la base de datos (Supabase / PostgreSQL)
-- =====================================================================
-- Principio: no guardar lo que no necesitamos.
--   · Los chats, los recibos del abrazo, Mis abrazos y el PIN de alarma
--     viven SOLO en el móvil de cada persona. No hay tablas para ellos.
--   · La app nunca guarda la ubicación de nadie: solo los Puntos HugzUp fijos.
-- Row Level Security (RLS) está activado en todas las tablas: cada persona
-- solo puede leer y escribir lo que le corresponde.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Perfiles
-- ---------------------------------------------------------------------
create table public.perfiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  nombre             text not null check (char_length(nombre) between 1 and 40),
  fecha_nacimiento   date not null,
  genero             text check (genero in ('mujer', 'hombre', 'no_binario', 'prefiero_no_decir')),
  bio                text check (char_length(bio) <= 160),
  circulo            text not null default 'amigos'
                       check (circulo in ('conocidos', 'amigos', 'verificados')),
  puntos             integer not null default 0,
  hugz               integer not null default 0,
  verificado         boolean not null default false,
  acepto_terminos_at timestamptz not null,
  created_at         timestamptz not null default now()
);

-- Solo mayores de 18 años (se comprueba con un trigger porque la edad cambia con el tiempo).
create function public.comprobar_mayoria_edad() returns trigger
language plpgsql as $$
begin
  if new.fecha_nacimiento > (current_date - interval '18 years') then
    raise exception 'HugzUp es solo para mayores de 18 años';
  end if;
  return new;
end;
$$;

create trigger perfiles_mayoria_edad
  before insert or update of fecha_nacimiento on public.perfiles
  for each row execute function public.comprobar_mayoria_edad();

-- ---------------------------------------------------------------------
-- Puntos HugzUp (lugares públicos fijos) y Golden Hours
-- ---------------------------------------------------------------------
create table public.puntos (
  id            text primary key,
  nombre        text not null,
  barrio        text not null,
  ciudad        text not null default 'Barcelona',
  descripcion   text not null,
  lat           double precision not null,
  lng           double precision not null,
  patrocinador  text,
  activo        boolean not null default true
);

create table public.golden_hours (
  id            uuid primary key default gen_random_uuid(),
  ciudad        text not null default 'Barcelona',
  empieza       timestamptz not null,
  termina       timestamptz not null,
  patrocinador  text,
  check (termina > empieza)
);

-- ---------------------------------------------------------------------
-- Solicitudes de abrazo y encuentros
-- ---------------------------------------------------------------------
create table public.solicitudes (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  punto_id      text not null references public.puntos (id),
  franja        timestamptz not null,          -- inicio de la franja de 30 min
  tipo          text not null check (tipo in ('rapido', 'largo', 'animo', 'celebracion', 'alegria', 'conexion')),
  circulo       text not null check (circulo in ('conocidos', 'amigos', 'verificados')),
  filtros       jsonb not null default '{}'::jsonb,  -- género, edad, valoración mínima
  especial_con  uuid references public.perfiles (id),  -- abrazo especial pagado con Hugz
  estado        text not null default 'buscando' check (estado in ('buscando', 'emparejada', 'cancelada')),
  encuentro_id  uuid,
  created_at    timestamptz not null default now()
);
create index solicitudes_busqueda on public.solicitudes (punto_id, franja) where estado = 'buscando';

create table public.encuentros (
  id            uuid primary key default gen_random_uuid(),
  punto_id      text not null references public.puntos (id),
  franja        timestamptz not null,
  tipo          text not null,
  color         text not null,                 -- color del encuentro (Turquesa, Violeta…)
  golden        boolean not null default false,
  estado        text not null default 'pendiente' check (estado in ('pendiente', 'hecho', 'cancelado')),
  created_at    timestamptz not null default now()
);

alter table public.solicitudes
  add constraint solicitudes_encuentro_fk foreign key (encuentro_id) references public.encuentros (id);

create table public.encuentro_miembros (
  encuentro_id  uuid not null references public.encuentros (id) on delete cascade,
  usuario_id    uuid not null references public.perfiles (id) on delete cascade,
  abrazo_hecho  boolean not null default false,  -- cada persona toca "Abrazo hecho"
  primary key (encuentro_id, usuario_id)
);

-- ---------------------------------------------------------------------
-- Después del abrazo: valoraciones y avales
-- ---------------------------------------------------------------------
create table public.valoraciones (
  encuentro_id  uuid not null references public.encuentros (id) on delete cascade,
  autor_id      uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  valorado_id   uuid not null references public.perfiles (id) on delete cascade,
  estrellas     smallint not null check (estrellas between 1 and 5),
  seguir_en_contacto boolean not null default false,
  created_at    timestamptz not null default now(),
  primary key (encuentro_id, autor_id, valorado_id),
  check (autor_id <> valorado_id)
);

create table public.avales (
  avalista_id   uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  avalado_id    uuid not null references public.perfiles (id) on delete cascade,
  encuentro_id  uuid not null references public.encuentros (id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (avalista_id, avalado_id),
  check (avalista_id <> avalado_id)
);

-- ---------------------------------------------------------------------
-- Seguridad: ángel de la guarda y denuncias
-- ---------------------------------------------------------------------
create table public.angeles (
  usuario_id    uuid primary key default auth.uid() references public.perfiles (id) on delete cascade,
  nombre        text not null,
  contacto      text not null,                 -- teléfono o email del ángel
  updated_at    timestamptz not null default now()
);

create table public.denuncias (
  id               uuid primary key default gen_random_uuid(),
  denunciante_id   uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  denunciado_id    uuid references public.perfiles (id) on delete set null,
  encuentro_id     uuid references public.encuentros (id) on delete set null,
  descripcion      text not null,
  copia_chat       jsonb,   -- copia enviada desde el móvil de quien denuncia, solo en este caso
  estado           text not null default 'abierta' check (estado in ('abierta', 'en_revision', 'resuelta')),
  created_at       timestamptz not null default now()
);

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.perfiles            enable row level security;
alter table public.puntos              enable row level security;
alter table public.golden_hours        enable row level security;
alter table public.solicitudes         enable row level security;
alter table public.encuentros          enable row level security;
alter table public.encuentro_miembros  enable row level security;
alter table public.valoraciones        enable row level security;
alter table public.avales              enable row level security;
alter table public.angeles             enable row level security;
alter table public.denuncias           enable row level security;

-- ¿Comparto (o he compartido) un encuentro con esta persona?
create function public.es_companero(otro uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from encuentro_miembros a
    join encuentro_miembros b on a.encuentro_id = b.encuentro_id
    where a.usuario_id = auth.uid() and b.usuario_id = otro
  );
$$;

-- ¿Soy miembro de este encuentro?
create function public.soy_miembro(enc uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from encuentro_miembros where encuentro_id = enc and usuario_id = auth.uid());
$$;

-- Perfiles: ves el tuyo y el de las personas con las que quedas.
create policy "ver mi perfil y el de mis encuentros" on public.perfiles
  for select to authenticated using (id = auth.uid() or public.es_companero(id));
create policy "crear mi perfil" on public.perfiles
  for insert to authenticated with check (id = auth.uid());
create policy "editar mi perfil" on public.perfiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Puntos, Hugz y verificación NO se pueden tocar desde la app: solo desde el servidor.
revoke insert, update on public.perfiles from anon, authenticated;
grant insert (id, nombre, fecha_nacimiento, genero, bio, circulo, acepto_terminos_at) on public.perfiles to authenticated;
grant update (nombre, genero, bio, circulo) on public.perfiles to authenticated;

-- Puntos y Golden Hours: públicos.
create policy "puntos visibles" on public.puntos for select to anon, authenticated using (activo);
create policy "golden hours visibles" on public.golden_hours for select to anon, authenticated using (true);

-- Solicitudes: solo las tuyas.
create policy "ver mis solicitudes" on public.solicitudes
  for select to authenticated using (usuario_id = auth.uid());
create policy "crear mis solicitudes" on public.solicitudes
  for insert to authenticated with check (usuario_id = auth.uid() and estado = 'buscando');
create policy "cancelar mis solicitudes" on public.solicitudes
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid() and estado = 'cancelada');
revoke update on public.solicitudes from anon, authenticated;
grant update (estado) on public.solicitudes to authenticated;

-- Encuentros: solo si eres miembro. Se crean desde el servidor (emparejamiento).
create policy "ver mis encuentros" on public.encuentros
  for select to authenticated using (public.soy_miembro(id));
create policy "ver miembros de mis encuentros" on public.encuentro_miembros
  for select to authenticated using (public.soy_miembro(encuentro_id));
create policy "marcar abrazo hecho" on public.encuentro_miembros
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
revoke update on public.encuentro_miembros from anon, authenticated;
grant update (abrazo_hecho) on public.encuentro_miembros to authenticated;

-- Valoraciones y avales: solo entre personas del mismo encuentro.
create policy "ver mis valoraciones" on public.valoraciones
  for select to authenticated using (autor_id = auth.uid() or valorado_id = auth.uid());
create policy "valorar a mis compañeros" on public.valoraciones
  for insert to authenticated
  with check (autor_id = auth.uid() and public.soy_miembro(encuentro_id)
              and exists (select 1 from public.encuentro_miembros m
                          where m.encuentro_id = valoraciones.encuentro_id and m.usuario_id = valorado_id));

create policy "ver mis avales" on public.avales
  for select to authenticated using (avalista_id = auth.uid() or avalado_id = auth.uid());
create policy "avalar a mis compañeros" on public.avales
  for insert to authenticated
  with check (avalista_id = auth.uid() and public.soy_miembro(encuentro_id)
              and exists (select 1 from public.encuentro_miembros m
                          where m.encuentro_id = avales.encuentro_id and m.usuario_id = avalado_id));

-- Ángel de la guarda: solo el tuyo.
create policy "gestionar mi ángel" on public.angeles
  for all to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- Denuncias: puedes crearlas y ver las tuyas; el equipo las gestiona desde el panel.
create policy "crear denuncia" on public.denuncias
  for insert to authenticated with check (denunciante_id = auth.uid());
create policy "ver mis denuncias" on public.denuncias
  for select to authenticated using (denunciante_id = auth.uid());

-- =====================================================================
-- Datos iniciales: Puntos HugzUp de Barcelona (PROVISIONALES)
-- La lista definitiva está pendiente de decidir.
-- =====================================================================
insert into public.puntos (id, nombre, barrio, descripcion, lat, lng, patrocinador) values
  ('sol',        'Plaça del Sol',                'Gràcia',       'En el centro de la plaza, junto a la entrada del parking', 41.4005, 2.1563, null),
  ('diamant',    'Plaça del Diamant',            'Gràcia',       'Al lado de la escultura de la Colometa',                   41.4038, 2.1585, null),
  ('catalunya',  'Plaça de Catalunya',           'Eixample',     'En la fuente del lado de Rambla de Catalunya',             41.3870, 2.1701, null),
  ('ciutadella', 'Arc de Triomf',                'Sant Pere',    'Bajo el arco, lado del paseo',                             41.3911, 2.1806, null),
  ('reial',      'Plaça Reial',                  'Ciutat Vella', 'En la fuente central de las Tres Gracias',                 41.3801, 2.1754, null),
  ('gat',        'El Gat del Raval',             'Raval',        'Junto a la escultura del gato de Botero',                  41.3797, 2.1689, null),
  ('estel',      'L''Estel Ferit',               'Barceloneta',  'Frente a la escultura de los cubos, en la arena',          41.3764, 2.1925, null),
  ('sants',      'Parc de l''Espanya Industrial','Sants',        'En la entrada principal, junto al dragón',                 41.3770, 2.1418, null);
