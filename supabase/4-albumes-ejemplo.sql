-- Antaño: 3 álbumes de ejemplo (opcional), armados con las ilustraciones de ejemplo.
-- Ejecutar despues de 3-etapa-4.sql. Se borran desde Administración, Álbumes.
with nuevos as (
  insert into public.albumes (slug, titulo, descripcion, publicado) values
    ('puertos-y-barcos', 'Puertos y barcos', 'Álbum de ejemplo, armado con ilustraciones de prueba.', true),
    ('trenes-y-tranvias', 'Trenes y tranvías', 'Álbum de ejemplo, armado con ilustraciones de prueba.', true),
    ('vida-de-campo', 'Vida de campo', 'Álbum de ejemplo, armado con ilustraciones de prueba.', true)
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.album_fotos (album_id, foto_id)
select n.id, f.id from nuevos n join public.fotos f on f.licencia = 'ejemplo' and f.etiquetas && case n.slug
  when 'puertos-y-barcos' then array['puerto', 'barcos']
  when 'trenes-y-tranvias' then array['trenes', 'tranvía']
  else array['campo'] end
order by f.anio_desde;
