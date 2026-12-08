-- =====================================================================
-- HugzUp · Permisos explícitos de la API
-- =====================================================================
-- Los proyectos nuevos de Supabase no dan permisos automáticos sobre las
-- tablas creadas con SQL. Aquí se conceden solo los necesarios.
-- Las reglas RLS del esquema inicial siguen decidiendo QUÉ filas ve cada persona.
-- Se puede ejecutar varias veces sin problema.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Perfiles: leer (RLS limita a tu perfil y al de tus encuentros).
-- Crear y editar ya tienen permisos por columnas en el esquema inicial.
grant select on public.perfiles to authenticated;

-- Puntos y Golden Hours: lectura pública.
grant select on public.puntos, public.golden_hours to anon, authenticated;

-- Solicitudes: ver y crear las tuyas (cancelar ya tiene permiso por columna).
grant select, insert on public.solicitudes to authenticated;

-- Encuentros: solo lectura (se crean desde el servidor).
grant select on public.encuentros, public.encuentro_miembros to authenticated;

-- Valoraciones y avales.
grant select, insert on public.valoraciones, public.avales to authenticated;

-- Ángel de la guarda.
grant select, insert, update, delete on public.angeles to authenticated;

-- Denuncias.
grant select, insert on public.denuncias to authenticated;

-- Funciones que usan las reglas RLS.
grant execute on function public.es_companero(uuid), public.soy_miembro(uuid) to authenticated;
