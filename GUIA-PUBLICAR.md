# Publicar Antaño en internet

Sigue los pasos en orden. Cada uno termina con algo que puedes comprobar. Los nombres de los botones pueden variar un poco. Precios y límites revisados el 28 de diciembre de 2026 en los sitios oficiales: confírmalos antes de pagar.

## Qué necesitas y cuánto cuesta

| Servicio | Para qué | Para partir | Cuándo pagar más |
|---|---|---|---|
| Vercel | Alojar el sitio | Gratis | US$20 al mes (Pro) si el uso es comercial o superas los límites |
| Supabase | Datos, cuentas y fotos | Gratis | Desde US$25 al mes (Pro) para tener respaldos y que no se pause |
| NIC Chile | Dominio `.cl` | $9.990 al año | |
| Resend | Enviar los correos de registro | Gratis, 100 correos al día | US$20 al mes |

**Tres límites que conviene conocer:**

- **Vercel gratis es solo para uso personal o no comercial.** Sus términos no dicen si recibir donaciones cuenta como comercial. Pregúntales antes de activar las donaciones, o usa Pro.
- **Supabase gratis no hace respaldos automáticos y pausa el proyecto tras una semana sin actividad.** Incluye 1 GB para fotos. Recomiendo pasar a Pro antes de recibir fotos de otras personas, porque sin respaldo una pérdida sería definitiva.
- **Vercel gratis prepara hasta 5.000 versiones de imágenes al mes.** Si se supera, las fotos nuevas no se ven hasta que se renueve el cupo.

## Paso 1. Completar los textos legales

Hazlo antes de invitar a otras personas. Los textos son borradores y necesitan la revisión de un abogado.

- [ ] En `src/app/terminos/page.tsx`: nombre o razón social, RUT y domicilio.
- [ ] En `src/app/privacidad/page.tsx`: responsable y contacto, país donde se guardan los datos (tu proyecto de Supabase está en São Paulo, Brasil) y plazos de conservación.
- [ ] En esa misma página, agregar a Vercel y Resend entre los servicios que intervienen.
- [ ] En `src/componentes/legal.tsx`: quitar el aviso de borrador, solo después de la revisión.

Si me pasas los datos en el chat, puedo hacer estos cambios.

## Paso 2. Subir una versión de prueba

1. Crea una cuenta en https://vercel.com con el plan **Hobby**.
2. En PowerShell, entra a la carpeta:

   ```powershell
   cd C:\Antaño
   ```

3. Conecta la carpeta con Vercel:

   ```powershell
   npx.cmd vercel@latest link
   ```

   Se abrirá el navegador para que ingreses. Cuando pregunte por el nombre del proyecto, escribe `antano`, sin ñ. Si ya está ocupado, prueba con otro. En el resto, acepta lo que propone. Si ofrece conectar un repositorio de Git, responde que no.

4. En la página de Vercel, abre el proyecto y entra a **Settings > Environment Variables**. Agrega estas tres para **Production**:

   | Nombre | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | El mismo de tu archivo `.env.local` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | El mismo de `.env.local`. Empieza con `sb_publishable_` |
   | `NEXT_PUBLIC_SITIO_URL` | La dirección del proyecto en Vercel, por ejemplo `https://antano.vercel.app` |

   Para ver los dos primeros:

   ```powershell
   notepad C:\Antaño\.env.local
   ```

   **Nunca pongas una clave que empiece con `sb_secret_`.**

5. Publica:

   ```powershell
   npx.cmd vercel@latest --prod
   ```

6. Al terminar, muestra la dirección del sitio. Si no es la que escribiste en `NEXT_PUBLIC_SITIO_URL`, corrígela en Vercel y repite el paso 5. **Cada vez que cambies una variable hay que publicar de nuevo.**

**Comprueba:** abre la dirección en tu teléfono. Deben verse el inicio, el mapa y el juego.

## Paso 3. Avisar a Supabase de la nueva dirección

1. En Supabase, abre **Authentication > URL Configuration**.
2. En **Site URL**, pon la dirección de Vercel.
3. En **Redirect URLs**, agrega la misma dirección terminada en `/**`, por ejemplo `https://antano.vercel.app/**`. Deja también la de `localhost` para seguir probando en tu computador.

**Comprueba:** ingresa con tu cuenta en el sitio publicado, sube una foto desde el teléfono y apruébala.

## Paso 4. Poner tu dominio

1. Busca el nombre en https://www.nic.cl e inscríbelo. Queda a tu nombre cuando NIC Chile confirma el pago, y puede inscribirlo cualquier persona o empresa.
2. En Vercel, abre **Settings > Domains** y agrega el dominio.
3. NIC Chile no ofrece servicio de DNS, así que usa el de Vercel. En NIC Chile, modifica los datos del dominio y pon estos servidores:

   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```

   Si el dominio ya tenía correo u otro servicio, no los cambies todavía: primero hay que copiar sus registros a Vercel.

4. Espera a que Vercel marque el dominio como válido. Puede demorar.
5. En Vercel, cambia `NEXT_PUBLIC_SITIO_URL` a `https://tudominio.cl` y publica de nuevo (paso 2, punto 5).
6. En Supabase, repite el paso 3 con el dominio.

**Comprueba:** abre `https://tudominio.cl` y comparte una foto. El enlace debe usar tu dominio.

## Paso 5. Activar los correos

Hoy Supabase solo envía correos a los miembros de tu proyecto, y dos por hora. **Sin este paso nadie más puede registrarse.** Necesitas el dominio del paso 4.

1. Crea una cuenta en https://resend.com y agrega tu dominio.
2. Resend mostrará unos registros DNS. Cópialos en Vercel, en la sección **Domains** de tu cuenta, dentro de tu dominio. Espera a que Resend lo marque como verificado.
3. En Resend, crea una **API key** con permiso solo para enviar. No la pegues en el chat ni en ningún archivo.
4. En Supabase, abre **Authentication > Email > SMTP Settings**, actívalo y completa:

   | Campo | Valor |
   |---|---|
   | Sender email | `hola@tudominio.cl` |
   | Sender name | `Antaño` |
   | Host | `smtp.resend.com` |
   | Port | `465` |
   | Username | `resend` |
   | Password | La API key de Resend |

5. En Resend, deja desactivado el seguimiento de clics, porque puede dañar los enlaces de activación.
6. Los correos vienen en inglés. En las plantillas de correo de Supabase, cambia estas dos:

   **Confirm signup.** Asunto: `Activa tu cuenta en Antaño`

   ```html
   <p>Hola:</p>
   <p>Para activar tu cuenta en Antaño, abre este enlace en el mismo navegador donde te registraste:</p>
   <p><a href="{{ .ConfirmationURL }}">Activar mi cuenta</a></p>
   <p>Si no creaste esta cuenta, ignora este correo.</p>
   ```

   **Reset password.** Asunto: `Cambia tu contraseña de Antaño`

   ```html
   <p>Hola:</p>
   <p>Para elegir una contraseña nueva, abre este enlace en el mismo navegador donde la pediste:</p>
   <p><a href="{{ .ConfirmationURL }}">Cambiar mi contraseña</a></p>
   <p>Si no la pediste, ignora este correo.</p>
   ```

Con esto, Supabase permite 30 correos por hora. Ese límite se puede subir después.

**Comprueba:** registra una cuenta con un correo que no sea del proyecto, actívala y prueba "Olvidé mi contraseña".

## Paso 6. Cambiar los ejemplos por fotos reales

1. Sube y aprueba primero algunas fotos reales, para que el sitio no quede vacío. El juego necesita al menos cinco.
2. En Supabase, abre **SQL Editor** y borra los ejemplos. **No se puede deshacer:**

   ```sql
   delete from public.fotos where licencia = 'ejemplo';
   ```

3. En Administración, entra a "Álbumes" y borra los tres de ejemplo.

## Paso 7. Revisión final antes de difundirlo

- [ ] Los textos legales están completos y revisados.
- [ ] Activaste la verificación en dos pasos en Supabase, Vercel, Resend y tu correo.
- [ ] Decidiste si usarás Supabase Pro para tener respaldos.
- [ ] En una ventana de incógnito, `/admin` pide ingresar.
- [ ] Una foto enviada y sin aprobar no aparece en Explorar.
- [ ] El formulario para pedir el retiro de una foto llega a Administración.
- [ ] Alguien de confianza se registró y subió una foto desde su teléfono.
- [ ] Guardaste una copia de la carpeta `C:\Antaño` en otro lugar, sin `node_modules` ni `.next`.

## Después de publicar

- **Cambios en el sitio:** pruébalos en tu computador y publícalos con `npx.cmd vercel@latest --prod`.
- **Si algo sale mal:** en Vercel, abre **Deployments**, busca la versión anterior y vuelve a ella.
- **Tu computador y el sitio publicado usan la misma base de datos.** Lo que apruebes o borres en uno cambia en el otro.
- **Mapas:** los servidores de OpenStreetMap son gratuitos, sin garantía, y pueden cortar el acceso si hay mucho uso. Advierten en especial a servicios comerciales o que piden donaciones. Si el sitio crece, contrata un proveedor de mapas.
- **Donaciones:** `LEEME.md` explica cómo activarlas. En el sitio publicado, `DONACIONES_URL` se agrega en Vercel, no en `.env.local`.

## Fuentes

- Vercel: [términos](https://vercel.com/legal/terms), [precios](https://vercel.com/pricing), [imágenes](https://vercel.com/docs/image-optimization/limits-and-pricing), [regiones](https://vercel.com/docs/regions), [publicar](https://vercel.com/docs/cli/deploy), [servidores DNS](https://vercel.com/docs/domains/working-with-nameservers)
- Supabase: [precios](https://supabase.com/pricing), [correo](https://supabase.com/docs/guides/auth/auth-smtp), [salir a producción](https://supabase.com/docs/guides/deployment/going-into-prod)
- NIC Chile: [tarifas](https://www.nic.cl/dominios/tarifas.html), [DNS](https://www.nic.cl/ayuda/faq/ins-05.html)
- Resend: [precios](https://resend.com/pricing), [conexión con Supabase](https://resend.com/docs/send-with-supabase-smtp)
- OpenStreetMap: [condiciones de los mapas](https://operations.osmfoundation.org/policies/tiles/)
