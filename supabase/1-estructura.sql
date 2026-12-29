-- Antaño: tablas, funciones y reglas de acceso.
-- Se ejecuta UNA vez en Supabase: SQL Editor > New query > pegar > Run.
-- Todo va en una transaccion: si algo falla, no queda nada a medias.
begin;

-- Partimos de cero permisos en public: cada tabla abre solo lo que necesita.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
grant usage on schema public to anon, authenticated;

-- ---------------------------------------------------------------- Utilidades
create function public.normalizar(texto text) returns text
language sql immutable set search_path = '' as $$
  select translate(lower(coalesce(texto, '')), 'áàäâãéèëêíìïîóòöôõúùüûñç', 'aaaaaeeeeiiiiooooouuuunc')
$$;

create function public.a_enlace(texto text) returns text
language sql immutable set search_path = '' as $$
  select trim(both '-' from left(regexp_replace(public.normalizar(texto), '[^a-z0-9]+', '-', 'g'), 50))
$$;

-- -------------------------------------------------------------------- Tablas
create table public.ciudades (
  slug text primary key,
  nombre text not null,
  region text not null,
  lat double precision not null,
  lng double precision not null
);

create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9-]{1,40}$'),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 60),
  biografia text not null default '' check (char_length(biografia) <= 500),
  creado_en timestamptz not null default now()
);

-- Separada de perfiles: nadie puede darse permisos editando su propio perfil.
create table public.roles (
  usuario_id uuid primary key references public.perfiles (id) on delete cascade,
  rol text not null check (rol in ('moderador', 'administrador'))
);

create table public.fotos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  codigo text generated always as ('ANT-' || lpad(numero::text, 5, '0')) stored,
  slug text not null unique,
  titulo text not null check (char_length(btrim(titulo)) between 3 and 120),
  descripcion text not null default '' check (char_length(descripcion) <= 3000),
  anio_desde int not null check (anio_desde between 1840 and 2000),
  anio_hasta int not null check (anio_hasta between 1840 and 2000),
  aproximado boolean not null default false,
  decada int generated always as ((anio_desde / 10) * 10) stored,
  ciudad text not null references public.ciudades (slug),
  lugar text not null default '' check (char_length(lugar) <= 120),
  lat double precision check (lat between -57 and -17),
  lng double precision check (lng between -110 and -66),
  etiquetas text[] not null default '{}' check (cardinality(etiquetas) <= 10),
  autor text not null default '' check (char_length(autor) <= 120),
  aportante_id uuid references public.perfiles (id) on delete set null,
  licencia text not null check (licencia in ('cc-by', 'reservados', 'dominio-publico', 'ejemplo')),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobada', 'rechazada', 'retirada')),
  -- Aprobada: archivo en el almacen publico "fotos". Cualquier otro estado: en el privado "pendientes".
  ruta text not null unique,
  ancho int not null check (ancho between 1 and 10000),
  alto int not null check (alto between 1 and 10000),
  me_gusta int not null default 0,
  busqueda text not null default '',
  creada_en timestamptz not null default now(),
  publicada_en timestamptz,
  check (anio_hasta >= anio_desde),
  check ((lat is null) = (lng is null)),
  check (estado <> 'aprobada' or publicada_en is not null)
);
create index on public.fotos (estado, publicada_en desc);
create index on public.fotos (ciudad);
create index on public.fotos (aportante_id);
create index on public.fotos using gin (etiquetas);

create table public.permisos_foto (
  foto_id uuid primary key references public.fotos (id) on delete cascade,
  usuario_id uuid references public.perfiles (id) on delete set null,
  tipo text not null check (tipo in ('autoria', 'familiar', 'autorizacion', 'dominio-publico')),
  version_terminos text not null check (char_length(version_terminos) between 1 and 20),
  aceptado_en timestamptz not null default now()
);

create table public.revisiones (
  id bigint generated always as identity primary key,
  foto_id uuid not null references public.fotos (id) on delete cascade,
  revisor_id uuid references public.perfiles (id) on delete set null,
  accion text not null check (accion in ('aprobada', 'rechazada', 'retirada')),
  motivo text not null default '' check (char_length(motivo) <= 1000),
  creada_en timestamptz not null default now()
);
create index on public.revisiones (foto_id);

create table public.me_gusta (
  foto_id uuid not null references public.fotos (id) on delete cascade,
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (foto_id, usuario_id)
);

create table public.comentarios (
  id bigint generated always as identity primary key,
  foto_id uuid not null references public.fotos (id) on delete cascade,
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  oculto boolean not null default false,
  creado_en timestamptz not null default now()
);
create index on public.comentarios (foto_id, creado_en);
create index on public.comentarios (usuario_id, creado_en);

create table public.reportes (
  id bigint generated always as identity primary key,
  foto_id uuid not null references public.fotos (id) on delete cascade,
  comentario_id bigint references public.comentarios (id) on delete cascade,
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  motivo text not null check (motivo in ('datos', 'derechos', 'privacidad', 'ofensivo', 'otro')),
  detalle text not null default '' check (char_length(detalle) <= 1000),
  estado text not null default 'nuevo' check (estado in ('nuevo', 'resuelto')),
  creado_en timestamptz not null default now(),
  -- Una persona reporta una sola vez la misma foto o el mismo comentario.
  unique nulls not distinct (usuario_id, foto_id, comentario_id)
);

create table public.solicitudes_retiro (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('retiro', 'correccion', 'cuenta')),
  foto text not null default '' check (char_length(foto) <= 300),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 100),
  correo text not null check (char_length(correo) <= 200 and correo ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  mensaje text not null check (char_length(btrim(mensaje)) between 10 and 3000),
  estado text not null default 'nueva' check (estado in ('nueva', 'resuelta')),
  creada_en timestamptz not null default now()
);

-- ------------------------------------------------------- Funciones internas
create function public.es_equipo() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.roles where usuario_id = auth.uid())
$$;

-- Crea el perfil publico cuando alguien se registra.
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_nombre text := left(btrim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), 60);
  v_base text;
  v_usuario text;
begin
  if char_length(v_nombre) < 2 then v_nombre := 'Aportante'; end if;
  v_base := left(coalesce(nullif(public.a_enlace(v_nombre), ''), 'aportante'), 30);
  v_usuario := v_base;
  while exists (select 1 from public.perfiles where usuario = v_usuario) loop
    v_usuario := v_base || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  end loop;
  insert into public.perfiles (id, usuario, nombre) values (new.id, v_usuario, v_nombre);
  return new;
end $$;
create trigger al_registrarse after insert on auth.users
  for each row execute function public.crear_perfil();

create function public.preparar_foto() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.etiquetas := coalesce((
    select array_agg(distinct limpia) from (
      select left(btrim(regexp_replace(lower(e), '[^a-záéíóúüñ0-9 -]', '', 'g')), 40) as limpia
      from unnest(new.etiquetas) as e
    ) t where limpia <> ''
  ), '{}');
  new.busqueda := public.normalizar(concat_ws(' ', new.titulo,
    (select nombre from public.ciudades where slug = new.ciudad), new.lugar, new.autor,
    array_to_string(new.etiquetas, ' '), new.anio_desde, new.anio_hasta,
    'ANT-' || lpad(new.numero::text, 5, '0'), new.descripcion));
  return new;
end $$;
create trigger al_guardar_foto before insert or update on public.fotos
  for each row execute function public.preparar_foto();

create function public.contar_me_gusta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.fotos set me_gusta = me_gusta + 1 where id = new.foto_id;
  else
    update public.fotos set me_gusta = greatest(0, me_gusta - 1) where id = old.foto_id;
  end if;
  return null;
end $$;
create trigger al_cambiar_me_gusta after insert or delete on public.me_gusta
  for each row execute function public.contar_me_gusta();

create function public.frenar_abuso() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_recientes int;
begin
  if tg_table_name = 'comentarios' then
    select count(*) into v_recientes from public.comentarios
      where usuario_id = new.usuario_id and creado_en > now() - interval '10 minutes';
    if v_recientes >= 10 then
      raise exception 'Has comentado muchas veces seguidas. Espera unos minutos.';
    end if;
  elsif tg_table_name = 'reportes' then
    select count(*) into v_recientes from public.reportes
      where usuario_id = new.usuario_id and creado_en > now() - interval '1 hour';
    if v_recientes >= 20 then
      raise exception 'Has enviado muchos reportes seguidos. Intenta más tarde.';
    end if;
  else
    select count(*) into v_recientes from public.solicitudes_retiro
      where creada_en > now() - interval '1 hour';
    if v_recientes >= 300 then
      raise exception 'Estamos recibiendo muchas solicitudes. Intenta más tarde.';
    end if;
  end if;
  return new;
end $$;
create trigger frenar_comentarios before insert on public.comentarios
  for each row execute function public.frenar_abuso();
create trigger frenar_reportes before insert on public.reportes
  for each row execute function public.frenar_abuso();
create trigger frenar_solicitudes before insert on public.solicitudes_retiro
  for each row execute function public.frenar_abuso();

-- --------------------------------------------- Acciones que usa el sitio web
-- Unica forma de aportar una foto: siempre queda pendiente y con su permiso.
create function public.enviar_foto(
  p_titulo text, p_descripcion text, p_anio_desde int, p_anio_hasta int, p_aproximado boolean,
  p_ciudad text, p_lugar text, p_lat double precision, p_lng double precision, p_etiquetas text[],
  p_autor text, p_licencia text, p_ruta text, p_ancho int, p_alto int,
  p_tipo_permiso text, p_version_terminos text, p_acepta boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_usuario uuid := auth.uid();
  v_id uuid := gen_random_uuid();
begin
  if v_usuario is null then raise exception 'Debes iniciar sesión.'; end if;
  if p_acepta is not true then raise exception 'Debes aceptar la declaración de permiso.'; end if;
  if p_licencia = 'ejemplo' then raise exception 'Elige una licencia válida.'; end if;
  -- El candado evita pasar el limite enviando varias fotos al mismo tiempo.
  perform pg_advisory_xact_lock(hashtext(v_usuario::text));
  if (select count(*) from public.fotos where aportante_id = v_usuario and estado = 'pendiente') >= 20 then
    raise exception 'Ya tienes 20 fotos en revisión. Espera a que revisemos algunas.';
  end if;
  if p_ruta is null or p_ruta not like v_usuario::text || '/%' or not exists (
    select 1 from storage.objects where bucket_id = 'pendientes' and name = p_ruta
  ) then
    raise exception 'No encontramos la imagen. Vuelve a subirla.';
  end if;

  insert into public.fotos (id, slug, titulo, descripcion, anio_desde, anio_hasta, aproximado, ciudad,
    lugar, lat, lng, etiquetas, autor, aportante_id, licencia, ruta, ancho, alto)
  values (v_id, coalesce(nullif(public.a_enlace(p_titulo), ''), 'foto') || '-' || substr(v_id::text, 1, 8),
    btrim(p_titulo), btrim(coalesce(p_descripcion, '')), p_anio_desde, p_anio_hasta, coalesce(p_aproximado, false),
    p_ciudad, btrim(coalesce(p_lugar, '')), p_lat, p_lng, coalesce(p_etiquetas, '{}'),
    btrim(coalesce(p_autor, '')), v_usuario, p_licencia, p_ruta, p_ancho, p_alto);
  insert into public.permisos_foto (foto_id, usuario_id, tipo, version_terminos)
  values (v_id, v_usuario, p_tipo_permiso, p_version_terminos);
  return v_id;
end $$;

create function public.publicar_foto(p_foto uuid, p_ruta text, p_ancho int, p_alto int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_equipo() then raise exception 'No tienes permiso para esta acción.'; end if;
  if not exists (select 1 from storage.objects where bucket_id = 'fotos' and name = p_ruta) then
    raise exception 'Falta la imagen pública.';
  end if;
  update public.fotos set estado = 'aprobada', ruta = p_ruta, ancho = p_ancho, alto = p_alto,
    publicada_en = coalesce(publicada_en, now())
  where id = p_foto and estado <> 'aprobada';
  if not found then raise exception 'La foto ya estaba publicada o no existe.'; end if;
  insert into public.revisiones (foto_id, revisor_id, accion) values (p_foto, auth.uid(), 'aprobada');
end $$;

create function public.rechazar_foto(p_foto uuid, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_equipo() then raise exception 'No tienes permiso para esta acción.'; end if;
  if char_length(btrim(coalesce(p_motivo, ''))) < 5 then raise exception 'Explica el motivo del rechazo.'; end if;
  update public.fotos set estado = 'rechazada' where id = p_foto and estado = 'pendiente';
  if not found then raise exception 'La foto ya fue revisada o no existe.'; end if;
  insert into public.revisiones (foto_id, revisor_id, accion, motivo)
  values (p_foto, auth.uid(), 'rechazada', btrim(p_motivo));
end $$;

-- p_ruta es la copia privada; el sitio borra despues el archivo publico.
create function public.retirar_foto(p_foto uuid, p_motivo text, p_ruta text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_equipo() then raise exception 'No tienes permiso para esta acción.'; end if;
  if char_length(btrim(coalesce(p_motivo, ''))) < 5 then raise exception 'Explica el motivo del retiro.'; end if;
  update public.fotos set estado = 'retirada', ruta = p_ruta
  where id = p_foto and estado = 'aprobada' and licencia <> 'ejemplo';
  if not found then raise exception 'La foto no está publicada.'; end if;
  insert into public.revisiones (foto_id, revisor_id, accion, motivo)
  values (p_foto, auth.uid(), 'retirada', btrim(p_motivo));
end $$;

-- Totales por ciudad, decada y etiqueta para los accesos y filtros.
create function public.resumen_archivo() returns jsonb
language sql stable set search_path = '' as $$
  with a as (select * from public.fotos where estado = 'aprobada')
  select jsonb_build_object(
    'ciudades', coalesce((select jsonb_agg(t order by t.nombre) from (
      select c.slug, c.nombre, count(*)::int as cantidad from a join public.ciudades c on c.slug = a.ciudad
      group by c.slug, c.nombre) t), '[]'),
    'decadas', coalesce((select jsonb_agg(t order by t.decada) from (
      select decada, count(*)::int as cantidad,
        (array_agg(ruta order by me_gusta desc, publicada_en desc))[1] as ruta,
        (array_agg(licencia order by me_gusta desc, publicada_en desc))[1] as licencia
      from a group by decada) t), '[]'),
    'etiquetas', coalesce((select jsonb_agg(t.e order by t.n desc, t.e) from (
      select e, count(*) as n from a, unnest(a.etiquetas) as e group by e order by n desc, e limit 60) t), '[]')
  )
$$;

create function public.puede_subir_archivo() returns boolean
language sql stable security definer set search_path = '' as $$
  select count(*) < 40 from storage.objects
  where bucket_id = 'pendientes' and name like auth.uid()::text || '/%'
$$;

create function public.archivo_en_uso(p_ruta text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.fotos where ruta = p_ruta)
$$;

-- --------------------------------------------------------- Reglas de acceso
alter table public.ciudades enable row level security;
alter table public.perfiles enable row level security;
alter table public.roles enable row level security;
alter table public.fotos enable row level security;
alter table public.permisos_foto enable row level security;
alter table public.revisiones enable row level security;
alter table public.me_gusta enable row level security;
alter table public.comentarios enable row level security;
alter table public.reportes enable row level security;
alter table public.solicitudes_retiro enable row level security;

-- Por si el proyecto entrega permisos automaticos a las tablas nuevas.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on public.ciudades, public.perfiles, public.fotos, public.comentarios to anon, authenticated;
grant select on public.roles, public.permisos_foto, public.revisiones, public.me_gusta,
  public.reportes, public.solicitudes_retiro to authenticated;
grant update (nombre, biografia) on public.perfiles to authenticated;
grant update (titulo, descripcion, anio_desde, anio_hasta, aproximado, ciudad, lugar, lat, lng, etiquetas,
  autor, licencia) on public.fotos to authenticated;
grant insert (foto_id), delete on public.me_gusta to authenticated;
grant insert (foto_id, texto), update (oculto), delete on public.comentarios to authenticated;
grant insert (foto_id, comentario_id, motivo, detalle), update (estado) on public.reportes to authenticated;
grant insert (tipo, foto, nombre, correo, mensaje) on public.solicitudes_retiro to anon, authenticated;
grant update (estado), delete on public.solicitudes_retiro to authenticated;

grant execute on function public.normalizar(text), public.es_equipo(), public.resumen_archivo() to anon, authenticated;
grant execute on function public.enviar_foto, public.publicar_foto, public.rechazar_foto, public.retirar_foto,
  public.puede_subir_archivo, public.archivo_en_uso to authenticated;

create policy "ciudades: lectura publica" on public.ciudades for select using (true);

create policy "perfiles: lectura publica" on public.perfiles for select using (true);
create policy "perfiles: cada uno edita el suyo" on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "roles: cada uno ve el suyo" on public.roles for select to authenticated
  using (usuario_id = (select auth.uid()));

create policy "fotos: publicas, propias o equipo" on public.fotos for select
  using (estado = 'aprobada' or aportante_id = (select auth.uid()) or (select public.es_equipo()));
create policy "fotos: solo el equipo edita" on public.fotos for update to authenticated
  using ((select public.es_equipo())) with check ((select public.es_equipo()));

create policy "permisos: propios o equipo" on public.permisos_foto for select to authenticated
  using (usuario_id = (select auth.uid()) or (select public.es_equipo()));

create policy "revisiones: aportante o equipo" on public.revisiones for select to authenticated
  using ((select public.es_equipo()) or exists (
    select 1 from public.fotos f where f.id = foto_id and f.aportante_id = (select auth.uid())));

create policy "me gusta: ver los propios" on public.me_gusta for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy "me gusta: marcar fotos publicas" on public.me_gusta for insert to authenticated
  with check (usuario_id = (select auth.uid()) and exists (
    select 1 from public.fotos f where f.id = foto_id and f.estado = 'aprobada'));
create policy "me gusta: quitar el propio" on public.me_gusta for delete to authenticated
  using (usuario_id = (select auth.uid()));

create policy "comentarios: visibles en fotos publicas" on public.comentarios for select
  using ((select public.es_equipo()) or usuario_id = (select auth.uid()) or (not oculto and exists (
    select 1 from public.fotos f where f.id = foto_id and f.estado = 'aprobada')));
create policy "comentarios: con cuenta en fotos publicas" on public.comentarios for insert to authenticated
  with check (usuario_id = (select auth.uid()) and exists (
    select 1 from public.fotos f where f.id = foto_id and f.estado = 'aprobada'));
create policy "comentarios: el equipo oculta" on public.comentarios for update to authenticated
  using ((select public.es_equipo())) with check ((select public.es_equipo()));
create policy "comentarios: borrar propio o equipo" on public.comentarios for delete to authenticated
  using (usuario_id = (select auth.uid()) or (select public.es_equipo()));

create policy "reportes: solo el equipo los ve" on public.reportes for select to authenticated
  using ((select public.es_equipo()));
create policy "reportes: con cuenta en fotos publicas" on public.reportes for insert to authenticated
  with check (usuario_id = (select auth.uid())
    and exists (select 1 from public.fotos f where f.id = foto_id and f.estado = 'aprobada')
    and (comentario_id is null or exists (
      select 1 from public.comentarios c where c.id = comentario_id and c.foto_id = reportes.foto_id)));
create policy "reportes: el equipo resuelve" on public.reportes for update to authenticated
  using ((select public.es_equipo())) with check ((select public.es_equipo()));

create policy "solicitudes: cualquiera puede enviar" on public.solicitudes_retiro for insert to anon, authenticated
  with check (true);
create policy "solicitudes: solo el equipo las ve" on public.solicitudes_retiro for select to authenticated
  using ((select public.es_equipo()));
create policy "solicitudes: el equipo resuelve" on public.solicitudes_retiro for update to authenticated
  using ((select public.es_equipo())) with check ((select public.es_equipo()));
create policy "solicitudes: el equipo borra" on public.solicitudes_retiro for delete to authenticated
  using ((select public.es_equipo()));

-- ------------------------------------------------- Almacenamiento de imagenes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('pendientes', 'pendientes', false, 15728640, array['image/jpeg']),
  ('fotos', 'fotos', true, 15728640, array['image/jpeg']);

create policy "pendientes: subir a la carpeta propia" on storage.objects for insert to authenticated
  with check (bucket_id = 'pendientes' and (
    ((storage.foldername(name))[1] = (select auth.uid())::text and (select public.puede_subir_archivo()))
    or (select public.es_equipo())));
create policy "pendientes: ver propias o equipo" on storage.objects for select to authenticated
  using (bucket_id = 'pendientes' and (
    (storage.foldername(name))[1] = (select auth.uid())::text or (select public.es_equipo())));
create policy "pendientes: borrar sin usar o equipo" on storage.objects for delete to authenticated
  using (bucket_id = 'pendientes' and ((select public.es_equipo()) or (
    (storage.foldername(name))[1] = (select auth.uid())::text and not public.archivo_en_uso(name))));
create policy "fotos: el equipo publica" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (select public.es_equipo()));
create policy "fotos: el equipo ve" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (select public.es_equipo()));
create policy "fotos: el equipo borra" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (select public.es_equipo()));

-- ------------------------------------------------------------------- Ciudades
insert into public.ciudades (slug, nombre, region, lat, lng) values
  ('arica', 'Arica', 'Arica y Parinacota', -18.4783, -70.3126),
  ('iquique', 'Iquique', 'Tarapacá', -20.2307, -70.1357),
  ('antofagasta', 'Antofagasta', 'Antofagasta', -23.6509, -70.3975),
  ('calama', 'Calama', 'Antofagasta', -22.4544, -68.9294),
  ('tocopilla', 'Tocopilla', 'Antofagasta', -22.0920, -70.1979),
  ('copiapo', 'Copiapó', 'Atacama', -27.3668, -70.3323),
  ('vallenar', 'Vallenar', 'Atacama', -28.5708, -70.7581),
  ('la-serena', 'La Serena', 'Coquimbo', -29.9027, -71.2519),
  ('coquimbo', 'Coquimbo', 'Coquimbo', -29.9533, -71.3436),
  ('ovalle', 'Ovalle', 'Coquimbo', -30.6011, -71.1990),
  ('valparaiso', 'Valparaíso', 'Valparaíso', -33.0472, -71.6127),
  ('vina-del-mar', 'Viña del Mar', 'Valparaíso', -33.0245, -71.5518),
  ('quillota', 'Quillota', 'Valparaíso', -32.8834, -71.2489),
  ('san-antonio', 'San Antonio', 'Valparaíso', -33.5933, -71.6217),
  ('los-andes', 'Los Andes', 'Valparaíso', -32.8337, -70.5983),
  ('hanga-roa', 'Hanga Roa (Rapa Nui)', 'Valparaíso', -27.1500, -109.4300),
  ('santiago', 'Santiago', 'Metropolitana', -33.4489, -70.6693),
  ('melipilla', 'Melipilla', 'Metropolitana', -33.6890, -71.2153),
  ('rancagua', 'Rancagua', 'O''Higgins', -34.1708, -70.7444),
  ('san-fernando', 'San Fernando', 'O''Higgins', -34.5843, -70.9890),
  ('curico', 'Curicó', 'Maule', -34.9828, -71.2394),
  ('talca', 'Talca', 'Maule', -35.4264, -71.6554),
  ('linares', 'Linares', 'Maule', -35.8467, -71.5931),
  ('constitucion', 'Constitución', 'Maule', -35.3333, -72.4117),
  ('chillan', 'Chillán', 'Ñuble', -36.6066, -72.1034),
  ('concepcion', 'Concepción', 'Biobío', -36.8270, -73.0498),
  ('talcahuano', 'Talcahuano', 'Biobío', -36.7249, -73.1168),
  ('lota', 'Lota', 'Biobío', -37.0893, -73.1577),
  ('los-angeles', 'Los Ángeles', 'Biobío', -37.4697, -72.3537),
  ('temuco', 'Temuco', 'La Araucanía', -38.7359, -72.5904),
  ('angol', 'Angol', 'La Araucanía', -37.7952, -72.7164),
  ('valdivia', 'Valdivia', 'Los Ríos', -39.8142, -73.2459),
  ('osorno', 'Osorno', 'Los Lagos', -40.5739, -73.1335),
  ('puerto-montt', 'Puerto Montt', 'Los Lagos', -41.4693, -72.9424),
  ('ancud', 'Ancud', 'Los Lagos', -41.8697, -73.8203),
  ('castro', 'Castro', 'Los Lagos', -42.4721, -73.7732),
  ('coyhaique', 'Coyhaique', 'Aysén', -45.5752, -72.0662),
  ('puerto-natales', 'Puerto Natales', 'Magallanes', -51.7236, -72.4875),
  ('punta-arenas', 'Punta Arenas', 'Magallanes', -53.1638, -70.9171);

commit;
