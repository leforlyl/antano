# Publicar Antaño en internet

Sigue los pasos en orden. Cada uno termina con algo que puedes comprobar. Los nombres de los botones pueden variar un poco. Precios y límites revisados el 28 de diciembre de 2026 en los sitios oficiales: confírmalos antes de pagar.

## Qué necesitas y cuánto cuesta

| Servicio | Para qué | Para partir | Cuándo pagar más |
|---|---|---|---|
| GitHub Pages | Alojar el sitio | Gratis, con el código público | |
| Supabase | Datos, cuentas y fotos | Gratis | Desde US$25 al mes (Pro) para tener respaldos y que no se pause |
| NIC Chile | Dominio `.cl` | $9.990 al año | |
| Resend | Enviar los correos de registro | Gratis, 100 correos al día | US$20 al mes |

**Tres límites que conviene conocer:**

- **El código queda a la vista.** GitHub Pages gratis exige un repositorio público. No lleva claves secretas ni datos de personas.
- **Supabase gratis no hace respaldos automáticos y pausa el proyecto tras una semana sin actividad.** Incluye 1 GB para fotos. Recomiendo pasar a Pro antes de recibir fotos de otras personas, porque sin respaldo una pérdida sería definitiva.
- **GitHub Pages tiene límites de tamaño y de uso, y no permite tiendas ni servicios comerciales.** Revisa sus condiciones antes de activar las donaciones: https://docs.github.com/es/pages/getting-started-with-github-pages/github-pages-limits

## Paso 1. Completar los textos legales

Hazlo antes de invitar a otras personas. Los textos son borradores y necesitan la revisión de un abogado.

- [ ] En `src/app/terminos/page.tsx`: nombre o razón social, RUT y domicilio.
- [ ] En `src/app/privacidad/page.tsx`: responsable y contacto, país donde se guardan los datos (tu proyecto de Supabase está en São Paulo, Brasil) y plazos de conservación.
- [ ] En esa misma página, agregar a Resend entre los servicios que intervienen.
- [ ] En `src/componentes/legal.tsx`: quitar el aviso de borrador, solo después de la revisión.

Si me pasas los datos en el chat, puedo hacer estos cambios.

## Paso 2. Publicar en GitHub

1. En https://github.com/leforlyl/antano, abre **Settings > Secrets and variables > Actions > Variables** y agrega estas dos con **New repository variable**:

   | Nombre | Valor |
   |---|---|
   | `SUPABASE_URL` | El de `NEXT_PUBLIC_SUPABASE_URL` en tu archivo `.env.local` |
   | `SUPABASE_PUBLISHABLE_KEY` | El de `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Empieza con `sb_publishable_` |

   Para verlos:

   ```powershell
   notepad C:\Antaño\.env.local
   ```

   **Nunca pongas una clave que empiece con `sb_secret_`.** La `sb_publishable_` sí puede quedar a la vista: los datos los protegen las reglas de Supabase.

2. En **Settings > General**, al final, usa **Change visibility** para dejar el repositorio público.
3. En **Settings > Pages**, en **Source**, elige **GitHub Actions**.
4. En **Actions**, abre **Publicar el sitio** y toca **Run workflow**. Demora unos minutos.

**Comprueba:** abre https://leforlyl.github.io/antano en tu teléfono. Deben verse el inicio, el mapa y el juego.

## Paso 3. Avisar a Supabase de la nueva dirección

1. En Supabase, abre **Authentication > URL Configuration**.
2. En **Site URL**, pon `https://leforlyl.github.io/antano`.
3. En **Redirect URLs**, agrega la misma dirección terminada en `/**`, es decir `https://leforlyl.github.io/antano/**`. Deja también la de `localhost` para seguir probando en tu computador.

**Comprueba:** ingresa con tu cuenta en el sitio publicado, sube una foto desde el teléfono y apruébala.

## Paso 4. Poner tu dominio

1. Busca el nombre en https://www.nic.cl e inscríbelo. Queda a tu nombre cuando NIC Chile confirma el pago, y puede inscribirlo cualquier persona o empresa.
2. NIC Chile no ofrece servicio de DNS, así que necesitas uno aparte, por ejemplo el plan gratis de Cloudflare. Ahí se crean los registros que pide GitHub: https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site
3. En GitHub, abre **Settings > Pages**, escribe el dominio en **Custom domain** y, cuando se pueda, marca **Enforce HTTPS**.
4. En **Actions**, ejecuta de nuevo **Publicar el sitio**. Toma la dirección nueva solo.
5. En Supabase, repite el paso 3 con el dominio.

**Comprueba:** abre `https://tudominio.cl` y comparte una foto. El enlace debe usar tu dominio.

## Paso 5. Activar los correos

Hoy Supabase solo envía correos a los miembros de tu proyecto, y dos por hora. **Sin este paso nadie más puede registrarse.** Necesitas el dominio del paso 4.

1. Crea una cuenta en https://resend.com y agrega tu dominio.
2. Resend mostrará unos registros DNS. Cópialos en el servicio de DNS que elegiste en el paso 4. Espera a que Resend lo marque como verificado.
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
- [ ] Activaste la verificación en dos pasos en Supabase, GitHub, Resend y tu correo.
- [ ] Decidiste si usarás Supabase Pro para tener respaldos.
- [ ] En una ventana de incógnito, `/admin` pide ingresar.
- [ ] Una foto enviada y sin aprobar no aparece en Explorar.
- [ ] El formulario para pedir el retiro de una foto llega a Administración.
- [ ] Alguien de confianza se registró y subió una foto desde su teléfono.
- [ ] Guardaste una copia de la carpeta `C:\Antaño` en otro lugar, sin `node_modules` ni `.next`.

## Después de publicar

- **Cambios en el sitio:** pruébalos en tu computador y súbelos a la rama `main`. GitHub publica cada cambio solo.
- **Fotos nuevas:** se ven apenas las apruebas. La vista previa al compartirlas aparece después de la actualización automática de cada madrugada, o al tocar **Run workflow**.
- **Fotos retiradas:** dejan de verse de inmediato, pero su título y descripción pueden seguir en el archivo publicado hasta la próxima actualización. Si es urgente, toca **Run workflow**.
- **Si dejas de tocar el proyecto 60 días,** GitHub pausa la actualización automática. Se reactiva en **Actions**.
- **Si algo sale mal:** en **Actions**, abre una publicación anterior que haya funcionado y elige **Re-run all jobs**.
- **Tu computador y el sitio publicado usan la misma base de datos.** Lo que apruebes o borres en uno cambia en el otro.
- **Mapas:** los servidores de OpenStreetMap son gratuitos, sin garantía, y pueden cortar el acceso si hay mucho uso. Advierten en especial a servicios comerciales o que piden donaciones. Si el sitio crece, contrata un proveedor de mapas.
- **Donaciones:** `LEEME.md` explica cómo activarlas. En el sitio publicado, el enlace se agrega como variable `DONACIONES_URL` en GitHub, igual que en el paso 2.

## Fuentes

- GitHub Pages: [límites](https://docs.github.com/es/pages/getting-started-with-github-pages/github-pages-limits), [dominio propio](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site)
- Supabase: [precios](https://supabase.com/pricing), [correo](https://supabase.com/docs/guides/auth/auth-smtp), [salir a producción](https://supabase.com/docs/guides/deployment/going-into-prod)
- NIC Chile: [tarifas](https://www.nic.cl/dominios/tarifas.html), [DNS](https://www.nic.cl/ayuda/faq/ins-05.html)
- Resend: [precios](https://resend.com/pricing), [conexión con Supabase](https://resend.com/docs/send-with-supabase-smtp)
- OpenStreetMap: [condiciones de los mapas](https://operations.osmfoundation.org/policies/tiles/)
