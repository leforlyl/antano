-- Corrige el juego: la decada correcta salia casi siempre en la primera opcion.
-- Solo hace falta si ejecutaste 3-etapa-4.sql antes del 29 de diciembre de 2026.
-- No cambia fotos, cuentas ni puntajes.
create or replace function public.elegir_rondas() returns jsonb
language sql volatile set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'foto', t.id, 'ruta', t.ruta, 'licencia', t.licencia, 'ancho', t.ancho, 'alto', t.alto, 'ciudad', t.nombre,
    'opciones', jsonb_build_array(t.inicio, t.inicio + 10, t.inicio + 20, t.inicio + 30))), '[]')
  from (
    -- El azar de las opciones va aparte: junto al "order by random()" usaria el
    -- mismo numero, y la correcta saldria casi siempre primera.
    select e.*, greatest(1840, least(e.decada - 10 * floor(random() * 4)::int, case when e.decada = 2000 then 1970 else 1960 end)) as inicio
    from (
      select f.id, f.ruta, f.licencia, f.ancho, f.alto, f.decada, c.nombre
      from public.fotos f join public.ciudades c on c.slug = f.ciudad
      where f.estado = 'aprobada' and f.anio_hasta / 10 = f.anio_desde / 10
      order by random() limit 5
    ) e
  ) t
$$;
