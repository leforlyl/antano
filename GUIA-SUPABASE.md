# Conectar Antaño con Supabase

Supabase guarda las cuentas, los datos y las imágenes. Haz estos pasos una sola vez y en orden. Los nombres de los botones pueden variar un poco si Supabase cambia su página.

## 1. Crear el proyecto

1. Entra a https://supabase.com y crea una cuenta gratuita.
2. Presiona **New project**.
3. Nombre: `antano`.
4. **Database Password:** usa el botón para generar una y guárdala en un lugar seguro. El sitio no la necesita, así que no la pegues en ningún archivo.
5. **Region:** South America (São Paulo).
6. Presiona **Create new project** y espera a que termine.

## 2. Crear las tablas y reglas

1. Copia el archivo de estructura. En PowerShell:

   ```powershell
   Get-Content -Raw -Encoding UTF8 C:\Antaño\supabase\1-estructura.sql | Set-Clipboard
   ```

2. En Supabase abre **SQL Editor**, crea una consulta nueva, pega con `Ctrl + V` y presiona **Run**.
3. Si aparece una advertencia sobre operaciones destructivas, es por las líneas que quitan permisos sobrantes. En un proyecto nuevo puedes confirmar.
4. Debe decir **Success**. Si muestra un error en rojo, no sigas: copia el mensaje y pégalo en el chat.
5. Para cargar las 20 imágenes de ejemplo, repite lo mismo con este archivo:

   ```powershell
   Get-Content -Raw -Encoding UTF8 C:\Antaño\supabase\2-ejemplos.sql | Set-Clipboard
   ```

6. Repite lo mismo con `3-etapa-4.sql` (álbumes, comunidad y juego). Es obligatorio. Los álbumes de ejemplo, `4-albumes-ejemplo.sql`, son opcionales.

## 3. Permitir los enlaces de los correos

1. Abre **Authentication** y luego **URL Configuration**.
2. **Site URL:** `http://localhost:3000`
3. En **Redirect URLs** agrega `http://localhost:3000/**`
4. Guarda.

## 4. Copiar las dos claves

1. En Supabase presiona **Connect**, arriba, o entra a **Project Settings > API Keys**. Necesitas:
   - **Project URL**, parecida a `https://abcdefgh.supabase.co`
   - **Publishable key**, que empieza con `sb_publishable_`
2. Abre el archivo de claves:

   ```powershell
   notepad C:\Antaño\.env.local
   ```

3. Pega cada valor después del signo `=`, sin espacios ni comillas. Guarda y cierra.

**Nunca uses la clave que empieza con `sb_secret_`.** Esa se salta todas las reglas de seguridad. Si la pegas por error, el sitio se detiene y te avisa.

## 5. Reiniciar el sitio

Si está encendido, apágalo con `Ctrl + C`. Luego:

```powershell
cd C:\Antaño
```

```powershell
npm.cmd run dev
```

## 6. Crear tu cuenta y hacerte administrador

1. Abre http://localhost:3000/registro y crea tu cuenta con **el mismo correo que usaste en Supabase**. El servicio de correo de prueba solo escribe a los miembros del proyecto.
2. Abre el enlace del correo en el mismo navegador.
3. En **SQL Editor** ejecuta esto, cambiando el correo por el tuyo:

   ```sql
   insert into public.roles (usuario_id, rol)
   select id, 'administrador' from auth.users where email = 'tu-correo@ejemplo.cl';
   ```

4. Recarga el sitio. En tu perfil aparecerá **Administración**.

Para nombrar a otra persona del equipo, usa lo mismo con su correo y `'moderador'`. Por ahora ambos roles pueden hacer lo mismo.

## Más adelante

- **Quitar las imágenes de ejemplo:** `delete from public.fotos where licencia = 'ejemplo';`
- **Probar con una segunda cuenta:** en **Authentication > Users > Add user**, crea un usuario y marca la opción de confirmarlo automáticamente.
- **Antes de abrir el sitio al público:** configura un servicio de correo propio en Supabase (SMTP), porque el de prueba envía muy pocos mensajes y solo al equipo.
