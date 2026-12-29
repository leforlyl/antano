// Prueba la base de datos y las reglas de acceso en un Postgres local en memoria.
// No se conecta a Supabase. Uso: npm run probar:reglas
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";

const db = new PGlite();
// Imitacion minima de lo que Supabase ya trae, incluidos sus permisos amplios por defecto.
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, unique (bucket_id, name));
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:cardinality(string_to_array(name, '/')) - 1] $$;
  alter table storage.objects enable row level security;
  grant usage on schema auth, storage, public to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);
await db.exec(await readFile("supabase/1-estructura.sql", "utf8"));
await db.exec(await readFile("supabase/2-ejemplos.sql", "utf8"));
await db.exec(await readFile("supabase/3-etapa-4.sql", "utf8"));
await db.exec(await readFile("supabase/4-albumes-ejemplo.sql", "utf8"));
await db.exec(await readFile("supabase/5-ajuste-juego.sql", "utf8"));

let fallas = 0;
const ver = (bien, nombre, extra = "") => { if (!bien) fallas++; console.log(bien ? "  bien " : "  MAL  ", nombre, bien ? "" : extra); };
async function como(rol, uid, sql, valores = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.uid', $1, true)", [uid ?? ""]);
    await tx.exec(`set local role ${rol}`);
    return tx.query(sql, valores);
  });
}
const puede = async (nombre, prueba, ...args) => { try { const r = await como(...args); ver(prueba(r), nombre, JSON.stringify(r.rows).slice(0, 200)); return r; } catch (e) { ver(false, nombre, e.message); } };
const falla = async (nombre, patron, ...args) => { try { const r = await como(...args); ver(false, nombre, `se permitio (${r.affectedRows} filas)`); } catch (e) { ver(patron.test(e.message), nombre, e.message); } };
const NADA = (r) => r.rows.length === 0, UNA = (r) => r.rows.length === 1, SIN_EFECTO = (r) => (r.affectedRows ?? 0) === 0, HECHO = (r) => r.affectedRows === 1;
const DENEGADO = /permission denied|row-level security/;

const alta = async (nombre) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [`${nombre}@prueba.test`, { nombre }])).rows[0].id;
const ana = await alta("Ana Núñez"), beto = await alta("Beto"), mod = await alta("Moderadora");
await alta("Ana Núñez"); await alta("x");
await db.query("insert into public.roles values ($1, 'moderador')", [mod]);

const enviar = (uid, ruta, cambios = {}) => {
  const v = { titulo: "La casa de mi abuela", desc: "", desde: 1950, hasta: 1955, aprox: true, ciudad: "talca", lugar: "", lat: null, lng: null, et: ["Familia", "campo; drop", "familia"], autor: "", lic: "cc-by", ruta, w: 1000, h: 800, permiso: "familiar", ver: "1", ok: true, ...cambios };
  return ["authenticated", uid, "select public.enviar_foto($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) as id", Object.values(v)];
};
const subir = (uid, balde, ruta, rol = "authenticated") => [rol, uid, "insert into storage.objects (bucket_id, name) values ($1, $2)", [balde, ruta]];

console.log("\nPerfiles");
const usuarios = (await db.query("select usuario, nombre from public.perfiles order by creado_en, usuario")).rows;
ver(usuarios.some((u) => u.usuario === "ana-nunez") && usuarios.some((u) => /^ana-nunez-[a-f0-9]{6}$/.test(u.usuario)), "nombres repetidos reciben usuario distinto");
ver(usuarios.some((u) => u.nombre === "Aportante"), "nombre invalido no impide registrarse");
await puede("edita su perfil", HECHO, "authenticated", ana, "update public.perfiles set biografia = 'Hola' where id = $1", [ana]);
await puede("no edita el perfil de otra persona", SIN_EFECTO, "authenticated", ana, "update public.perfiles set biografia = 'x' where id = $1", [beto]);
await falla("no puede darse un rol", DENEGADO, "authenticated", ana, "insert into public.roles values ($1, 'administrador')", [ana]);
await falla("el moderador tampoco reparte roles", DENEGADO, "authenticated", mod, "insert into public.roles values ($1, 'administrador')", [ana]);
await puede("no ve roles ajenos", NADA, "authenticated", ana, "select * from public.roles");
await falla("nadie anonimo lee correos", DENEGADO, "anon", null, "select * from auth.users");

console.log("\nSubida");
await falla("anonimo no sube archivos", DENEGADO, ...subir(null, "pendientes", "x/a.jpg", "anon"));
await falla("no sube a carpeta ajena", DENEGADO, ...subir(ana, "pendientes", `${beto}/a.jpg`));
await falla("no sube directo al almacen publico", DENEGADO, ...subir(ana, "fotos", "a.jpg"));
await puede("sube a su carpeta", HECHO, ...subir(ana, "pendientes", `${ana}/a.jpg`));
await puede("borra un archivo que no uso", HECHO, "authenticated", ana, "delete from storage.objects where name = $1", [`${ana}/a.jpg`]);
await puede("vuelve a subirlo", HECHO, ...subir(ana, "pendientes", `${ana}/a.jpg`));
await falla("no envia sin aceptar el permiso", /declaración/, ...enviar(ana, `${ana}/a.jpg`, { ok: false }));
await falla("no usa el archivo de otra persona", /No encontramos/, ...enviar(beto, `${ana}/a.jpg`));
await falla("no envia un archivo inexistente", /No encontramos/, ...enviar(ana, `${ana}/zzz.jpg`));
await falla("rechaza anios fuera de rango", /check constraint/, ...enviar(ana, `${ana}/a.jpg`, { hasta: 2015 }));
await falla("rechaza ubicacion fuera de Chile", /check constraint/, ...enviar(ana, `${ana}/a.jpg`, { lat: 40, lng: -3 }));
await falla("no se hace pasar por ejemplo", /licencia/, ...enviar(ana, `${ana}/a.jpg`, { lic: "ejemplo" }));
await falla("anonimo no envia", DENEGADO, "anon", ...enviar(null, "x/a.jpg").slice(1));
await falla("no inserta fotos saltandose la revision", DENEGADO, "authenticated", ana, "insert into public.fotos (slug, titulo, anio_desde, anio_hasta, ciudad, licencia, estado, ruta, ancho, alto, publicada_en) values ('x','xxx',1950,1950,'talca','cc-by','aprobada','x',1,1,now())");
const foto = (await puede("envia su foto", UNA, ...enviar(ana, `${ana}/a.jpg`))).rows[0].id;
const fila = (await db.query("select * from public.fotos where id = $1", [foto])).rows[0];
ver(fila.estado === "pendiente" && fila.aportante_id === ana && /^ANT-\d{5}$/.test(fila.codigo) && fila.decada === 1950, "queda pendiente, con codigo y decada");
ver(JSON.stringify(fila.etiquetas) === '["campo drop","familia"]', "limpia y une etiquetas repetidas", JSON.stringify(fila.etiquetas));
ver(fila.slug.startsWith("la-casa-de-mi-abuela-") && fila.busqueda.includes("talca"), "crea enlace y texto de busqueda");
await puede("no borra el archivo ya enviado", SIN_EFECTO, "authenticated", ana, "delete from storage.objects where name = $1", [`${ana}/a.jpg`]);

console.log("\nFotos pendientes");
const una = "select * from public.fotos where id = $1";
await puede("el publico no la ve", NADA, "anon", null, una, [foto]);
await puede("otra persona no la ve", NADA, "authenticated", beto, una, [foto]);
await puede("su aportante la ve", UNA, "authenticated", ana, una, [foto]);
await puede("el equipo la ve", UNA, "authenticated", mod, una, [foto]);
await puede("otra persona no ve el archivo", NADA, "authenticated", beto, "select * from storage.objects");
await puede("el permiso es privado", NADA, "authenticated", beto, "select * from public.permisos_foto");
await falla("anonimo no lee permisos", DENEGADO, "anon", null, "select * from public.permisos_foto");
await falla("no se aprueba sola", DENEGADO, "authenticated", ana, "update public.fotos set estado = 'aprobada', publicada_en = now() where id = $1", [foto]);
await falla("no llama a publicar", /permiso/, "authenticated", ana, "select public.publicar_foto($1, 'x', 1, 1)", [foto]);
await falla("anonimo no llama a publicar", DENEGADO, "anon", null, "select public.publicar_foto($1, 'x', 1, 1)", [foto]);
await puede("no edita su foto enviada", SIN_EFECTO, "authenticated", ana, "update public.fotos set titulo = 'Otro titulo' where id = $1", [foto]);
await falla("no comenta una foto pendiente", DENEGADO, "authenticated", ana, "insert into public.comentarios (foto_id, texto) values ($1, 'hola')", [foto]);
await falla("no marca me gusta en pendiente", DENEGADO, "authenticated", ana, "insert into public.me_gusta (foto_id) values ($1)", [foto]);

console.log("\nModeracion");
await puede("el equipo corrige datos", HECHO, "authenticated", mod, "update public.fotos set titulo = 'Casa en Talca' where id = $1", [foto]);
await falla("ni el equipo cambia el estado a mano", DENEGADO, "authenticated", mod, "update public.fotos set estado = 'aprobada' where id = $1", [foto]);
await falla("rechazar exige motivo", /motivo/, "authenticated", mod, "select public.rechazar_foto($1, '')", [foto]);
await falla("no publica sin imagen publica", /imagen pública/, "authenticated", mod, "select public.publicar_foto($1, 'p.jpg', 1000, 800)", [foto]);
await puede("el equipo sube la version publica", HECHO, ...subir(mod, "fotos", "p.jpg"));
await puede("el equipo publica", UNA, "authenticated", mod, "select public.publicar_foto($1, 'p.jpg', 1000, 800)", [foto]);
await puede("ahora el publico la ve", UNA, "anon", null, una, [foto]);
await falla("no se publica dos veces", /ya estaba/, "authenticated", mod, "select public.publicar_foto($1, 'p.jpg', 1000, 800)", [foto]);
await puede("la aportante ve su revision", UNA, "authenticated", ana, "select * from public.revisiones");
await puede("otra persona no ve revisiones", NADA, "authenticated", beto, "select * from public.revisiones");

console.log("\nParticipacion");
await falla("anonimo no comenta", DENEGADO, "anon", null, "insert into public.comentarios (foto_id, texto) values ($1, 'hola')", [foto]);
await puede("comenta con cuenta", HECHO, "authenticated", beto, "insert into public.comentarios (foto_id, texto) values ($1, 'Yo vivi ahi')", [foto]);
await falla("no comenta a nombre de otra persona", DENEGADO, "authenticated", beto, "insert into public.comentarios (foto_id, texto, usuario_id) values ($1, 'x', $2)", [foto, ana]);
await puede("no borra comentario ajeno", SIN_EFECTO, "authenticated", ana, "delete from public.comentarios");
await puede("no oculta comentarios sin ser equipo", SIN_EFECTO, "authenticated", ana, "update public.comentarios set oculto = true");
await puede("marca me gusta", HECHO, "authenticated", beto, "insert into public.me_gusta (foto_id) values ($1)", [foto]);
await falla("no lo marca dos veces", /duplicate/, "authenticated", beto, "insert into public.me_gusta (foto_id) values ($1)", [foto]);
await falla("no altera el contador", DENEGADO, "authenticated", beto, "update public.fotos set me_gusta = 999 where id = $1", [foto]);
await puede("el contador sube", (r) => r.rows[0].me_gusta === 1, "anon", null, una, [foto]);
await puede("no ve quien marco", NADA, "authenticated", ana, "select * from public.me_gusta");
await puede("quita su me gusta", HECHO, "authenticated", beto, "delete from public.me_gusta where foto_id = $1", [foto]);
await puede("el contador baja", (r) => r.rows[0].me_gusta === 0, "anon", null, una, [foto]);
const com = (await db.query("select id from public.comentarios")).rows[0].id;
await puede("reporta foto", HECHO, "authenticated", ana, "insert into public.reportes (foto_id, motivo) values ($1, 'datos')", [foto]);
await falla("no repite el reporte", /duplicate/, "authenticated", ana, "insert into public.reportes (foto_id, motivo) values ($1, 'otro')", [foto]);
await puede("reporta comentario", HECHO, "authenticated", ana, "insert into public.reportes (foto_id, comentario_id, motivo) values ($1, $2, 'ofensivo')", [foto, com]);
await falla("reporte con comentario de otra foto", DENEGADO, "authenticated", beto, "insert into public.reportes (foto_id, comentario_id, motivo) select id, $1, 'otro' from public.fotos where licencia = 'ejemplo' limit 1", [com]);
await puede("no lee reportes", NADA, "authenticated", ana, "select * from public.reportes");
await puede("el equipo lee reportes", (r) => r.rows.length === 2, "authenticated", mod, "select * from public.reportes");
await puede("el equipo oculta el comentario", HECHO, "authenticated", mod, "update public.comentarios set oculto = true where id = $1", [com]);
await puede("oculto no se ve en publico", NADA, "anon", null, "select * from public.comentarios");
for (let i = 0; i < 9; i++) await como("authenticated", beto, "insert into public.comentarios (foto_id, texto) values ($1, 'otra')", [foto]);
await falla("frena comentarios en cadena", /muchas veces/, "authenticated", beto, "insert into public.comentarios (foto_id, texto) values ($1, 'otra')", [foto]);

console.log("\nSolicitudes de retiro");
const sol = "insert into public.solicitudes_retiro (tipo, nombre, correo, mensaje) values ('retiro', 'Carla', $1, 'Aparece mi familia en la foto')";
await puede("cualquiera la envia", HECHO, "anon", null, sol, ["carla@prueba.test"]);
await falla("exige correo valido", /check constraint/, "anon", null, sol, ["no-es-correo"]);
await falla("anonimo no las lee", DENEGADO, "anon", null, "select * from public.solicitudes_retiro");
await puede("usuarios no las leen", NADA, "authenticated", ana, "select * from public.solicitudes_retiro");
await puede("el equipo las lee", UNA, "authenticated", mod, "select * from public.solicitudes_retiro");
await falla("una persona no retira fotos", /permiso/, "authenticated", ana, "select public.retirar_foto($1, 'porque si', 'r/a.jpg')", [foto]);
await puede("el equipo retira", UNA, "authenticated", mod, "select public.retirar_foto($1, 'Pedido de la familia', 'r/a.jpg')", [foto]);
await puede("retirada desaparece del publico", NADA, "anon", null, una, [foto]);

console.log("\nAlbumes");
const lista = (r) => r.rows[0].r;
const ejemplo = (await db.query("select id from public.fotos where licencia = 'ejemplo' order by numero limit 3")).rows.map((f) => f.id);
await puede("los ejemplos traen fotos", (r) => lista(r).length === 3 && lista(r).every((a) => a.cantidad > 0 && a.ruta), "anon", null, "select public.lista_albumes() as r");
await falla("sin ser equipo no crea albumes", /permiso/, "authenticated", ana, "select public.crear_album('Mi album', '')");
await falla("anonimo no crea albumes", DENEGADO, "anon", null, "select public.crear_album('Mi album', '')");
await falla("no inserta albumes directo", DENEGADO, "authenticated", mod, "insert into public.albumes (slug, titulo) values ('x', 'xxx')");
const album = (await puede("el equipo crea uno", UNA, "authenticated", mod, "select public.crear_album('Puertos y barcos', 'Hola') as id")).rows[0].id;
ver(/^puertos-y-barcos-[a-f0-9]{8}$/.test((await db.query("select slug from public.albumes where id = $1", [album])).rows[0].slug), "titulo repetido recibe otro enlace");
await falla("exige titulo valido", /check constraint/, "authenticated", mod, "select public.crear_album('a', '')");
for (const id of ejemplo) await puede("agrega una foto", UNA, "authenticated", mod, "select public.agregar_a_album($1, $2)", [album, id]);
await puede("repetir la foto no la duplica", UNA, "authenticated", mod, "select public.agregar_a_album($1, $2)", [album, ejemplo[0]]);
await falla("no agrega fotos sin publicar", /no está publicada/, "authenticated", mod, "select public.agregar_a_album($1, $2)", [album, foto]);
await falla("otra persona no agrega", /permiso/, "authenticated", ana, "select public.agregar_a_album($1, $2)", [album, ejemplo[0]]);
await puede("el publico no ve el borrador", NADA, "anon", null, "select * from public.albumes where id = $1", [album]);
await puede("ni sus fotos", NADA, "anon", null, "select * from public.album_fotos where album_id = $1", [album]);
await puede("ni pidiendo todos", (r) => lista(r).length === 3, "authenticated", ana, "select public.lista_albumes(true) as r");
await puede("el equipo si", (r) => lista(r).length === 4, "authenticated", mod, "select public.lista_albumes(true) as r");
await puede("otra persona no lo publica", SIN_EFECTO, "authenticated", ana, "update public.albumes set publicado = true where id = $1", [album]);
await puede("el equipo lo publica", HECHO, "authenticated", mod, "update public.albumes set publicado = true where id = $1", [album]);
const orden = async () => (await db.query("select foto_id from public.album_fotos where album_id = $1 order by posicion", [album])).rows.map((x) => ejemplo.indexOf(x.foto_id)).join("");
await como("authenticated", mod, "select public.mover_en_album($1, $2, true)", [album, ejemplo[2]]);
ver((await orden()) === "021", "mover hacia adelante", await orden());
await como("authenticated", mod, "select public.mover_en_album($1, $2, false)", [album, ejemplo[0]]);
ver((await orden()) === "201", "mover hacia atras", await orden());
await como("authenticated", mod, "select public.mover_en_album($1, $2, true)", [album, ejemplo[2]]);
ver((await orden()) === "201", "la primera no se mueve mas", await orden());
await falla("otra persona no reordena", /permiso/, "authenticated", ana, "select public.mover_en_album($1, $2, true)", [album, ejemplo[1]]);
await puede("otra persona no quita fotos", SIN_EFECTO, "authenticated", ana, "delete from public.album_fotos");
await puede("el equipo quita una", HECHO, "authenticated", mod, "delete from public.album_fotos where album_id = $1 and foto_id = $2", [album, ejemplo[0]]);
await puede("otra persona no borra el album", SIN_EFECTO, "authenticated", ana, "delete from public.albumes");
await puede("el equipo borra el album", HECHO, "authenticated", mod, "delete from public.albumes where id = $1", [album]);
ver((await db.query("select 1 from public.fotos where licencia = 'ejemplo'")).rows.length === 20, "borrar el album no borra fotos");

console.log("\nJuego");
let opcionesBien = true;
for (let i = 0; i < 40; i++) for (const r of lista(await como("anon", null, "select public.elegir_rondas() as r"))) {
  const d = (await db.query("select decada, anio_desde, anio_hasta from public.fotos where id = $1", [r.foto])).rows[0];
  if (!r.opciones.includes(d.decada) || new Set(r.opciones).size !== 4 || r.opciones[0] < 1840 || r.opciones[3] > 2000 || "decada" in r || "titulo" in r) opcionesBien = false;
}
ver(opcionesBien, "siempre hay una opcion correcta y no se entrega la respuesta");
await falla("sin cuenta no guarda partidas", DENEGADO, "anon", null, "select public.iniciar_partida()");
await falla("no crea partidas a mano", DENEGADO, "authenticated", ana, "insert into public.partidas (usuario_id, puntos) values ($1, 9999)", [ana]);
const juego = lista(await puede("inicia con cuenta", (r) => lista(r).partida && lista(r).rondas.length === 5, "authenticated", ana, "select public.iniciar_partida() as r"));
const responder = "select public.responder_ronda($1, $2, $3) as r";
const correcta = async (id) => (await db.query("select decada from public.fotos where id = $1", [id])).rows[0].decada;
const [r1, r2, r3] = juego.rondas, d1 = await correcta(r1.foto), d2 = await correcta(r2.foto);
await falla("no responde la partida de otra persona", /no es válida/, "authenticated", beto, responder, [juego.partida, r1.foto, d1]);
await falla("no responde fuera de las opciones", /no es válida/, "authenticated", ana, responder, [juego.partida, r1.foto, 1500]);
await puede("acertar da 100", (r) => lista(r) === 100, "authenticated", ana, responder, [juego.partida, r1.foto, d1]);
await falla("no responde dos veces", /ya fue respondida/, "authenticated", ana, responder, [juego.partida, r1.foto, d1]);
const cerca = r2.opciones.find((o) => Math.abs(o - d2) === 10);
await puede("la decada vecina da 50", (r) => lista(r) === 50, "authenticated", ana, responder, [juego.partida, r2.foto, cerca]);
await db.query("update public.fotos set estado = 'pendiente' where id = $1", [r3.foto]);
await falla("avisa si la foto ya no esta", /no está disponible/, "authenticated", ana, responder, [juego.partida, r3.foto, r3.opciones[0]]);
await db.query("update public.fotos set estado = 'aprobada' where id = $1", [r3.foto]);
await falla("no cambia sus puntos", DENEGADO, "authenticated", ana, "update public.partidas set puntos = 9999");
await falla("no cambia sus respuestas", DENEGADO, "authenticated", ana, "update public.respuestas_juego set puntos = 9999");
await puede("no ve partidas ajenas", NADA, "authenticated", beto, "select * from public.partidas");
await puede("ni respuestas ajenas", NADA, "authenticated", beto, "select * from public.respuestas_juego");
await puede("puntaje publico y propio", (r) => lista(r).mejores[0].puntos === 150 && lista(r).propio.puntos === 150 && lista(r).propio.puesto === 1, "authenticated", ana, "select public.puntajes_juego() as r");
await puede("sin cuenta ve los mejores", (r) => lista(r).mejores.length === 1 && lista(r).propio === null, "anon", null, "select public.puntajes_juego() as r");
for (let i = 0; i < 9; i++) await como("authenticated", ana, "select public.iniciar_partida()");
await puede("desde la partida 11 juega sin sumar", (r) => lista(r).partida === null && lista(r).rondas.length === 5, "authenticated", ana, "select public.iniciar_partida() as r");
await puede("invitado: solo se califica", (r) => lista(r) === 100, "anon", null, "select public.calificar($1, $2) as r", [r1.foto, d1]);

console.log("\nComunidad");
await puede("sin aportes publicados queda vacia", (r) => lista(r).length === 0, "anon", null, "select public.aportantes() as r");
await db.query("update public.fotos set aportante_id = $1 where licencia = 'ejemplo' and decada = 1950", [beto]);
await puede("ordena por fotos publicadas", (r) => lista(r).length === 1 && lista(r)[0].nombre === "Beto" && lista(r)[0].fotos.length >= 1 && lista(r)[0].fotos.length <= 3, "anon", null, "select public.aportantes() as r");
await db.query("update public.fotos set aportante_id = null where licencia = 'ejemplo'");

console.log("\nLimites y resumen");
for (let i = 0; i < 20; i++) { await como(...subir(beto, "pendientes", `${beto}/${i}.jpg`)); await como(...enviar(beto, `${beto}/${i}.jpg`)); }
await como(...subir(beto, "pendientes", `${beto}/20.jpg`));
await falla("maximo 20 en revision", /20 fotos/, ...enviar(beto, `${beto}/20.jpg`));
for (let i = 21; i < 40; i++) await como(...subir(beto, "pendientes", `${beto}/${i}.jpg`));
await falla("maximo 40 archivos por persona", DENEGADO, ...subir(beto, "pendientes", `${beto}/40.jpg`));
const resumen = (await puede("resumen publico", UNA, "anon", null, "select public.resumen_archivo() as r")).rows[0].r;
ver(resumen.ciudades.length === 8 && resumen.decadas.length === 10 && !resumen.ciudades.some((c) => c.slug === "talca"), "cuenta solo fotos publicadas", JSON.stringify(resumen).slice(0, 200));
await db.query("delete from auth.users where id = $1", [ana]);
ver((await db.query(una, [foto])).rows[0].aportante_id === null, "al borrar la cuenta, la foto queda sin nombre");
const sinRls = (await db.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity")).rows;
ver(sinRls.length === 0, "todas las tablas tienen reglas activas", JSON.stringify(sinRls));

// La respuesta correcta debe poder salir en cualquiera de las cuatro opciones.
const lugares = [0, 0, 0, 0];
for (let i = 0; i < 80; i++) {
  const { rows } = await db.query("select r->'opciones' as opciones, f.decada from jsonb_array_elements(public.elegir_rondas()) r join public.fotos f on f.id = (r->>'foto')::uuid");
  for (const { opciones, decada } of rows) lugares[opciones.indexOf(decada)]++;
}
ver(lugares.every((n) => n > 60 && n < 140), "juego: la correcta cambia de lugar", lugares.join(", "));

console.log(fallas ? `\n${fallas} pruebas fallaron` : "\nTodas las pruebas pasaron");
process.exit(fallas ? 1 : 0);
