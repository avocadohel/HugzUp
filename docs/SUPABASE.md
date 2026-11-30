# Configurar Supabase (servidor de HugzUp)

Supabase es el servidor de la app: guarda las cuentas, los perfiles, los Puntos HugzUp y, más adelante, el emparejamiento de abrazos.

Sin configurarlo, la app funciona igual pero en **modo demo** (sin cuentas y con datos de ejemplo).

Se tarda unos 15 minutos. Solo hay que hacerlo una vez por equipo.

## 1. Crear el proyecto

1. Entra en [supabase.com](https://supabase.com) y crea una cuenta (puedes usar GitHub).
2. Pulsa **New project**:
   - **Name:** `hugzup`
   - **Database password:** genera una y guárdala en un gestor de contraseñas.
   - **Region:** *West EU (Ireland)* o *Central EU (Frankfurt)*, para que los datos se queden en Europa (RGPD).
3. Espera un par de minutos a que se cree.

El plan gratuito es suficiente para la beta.

## 2. Crear las tablas

1. En el menú de la izquierda, abre **SQL Editor** y pulsa **New query**.
2. Copia todo el contenido de [`supabase/migrations/20261130000000_esquema_inicial.sql`](../supabase/migrations/20261130000000_esquema_inicial.sql) y pégalo.
3. Pulsa **Run**. Debe decir *Success*.
4. Abre otra **New query**, pega el contenido de [`supabase/migrations/20261130010000_permisos.sql`](../supabase/migrations/20261130010000_permisos.sql) y pulsa **Run**. Da a la app permiso para leer las tablas (los proyectos nuevos de Supabase no lo dan automáticamente).
5. En **Table Editor** verás las tablas `perfiles`, `puntos` (con 8 puntos de Barcelona), `solicitudes`, `encuentros`, etc.

## 3. Enviar un código en lugar de un enlace

La app entra con un **código de 6 cifras** que llega por email (sin contraseñas). Supabase envía un enlace por defecto, así que hay que cambiar dos plantillas.

Supabase solo deja editar las plantillas si se conecta un servicio de email propio (SMTP). Usamos **Resend**, que es gratis hasta 3.000 emails al mes.

### 3a. Conectar Resend

1. Crea una cuenta en [resend.com](https://resend.com) **con el mismo email con el que vas a probar la app**.
2. Ve a **API Keys → Create API Key**, con permiso *Sending access*, y copia la clave (empieza por `re_`). Solo se muestra una vez.
3. En Supabase, ve a **Authentication → Emails** y pulsa **Set up SMTP**. Activa *Enable custom SMTP* y rellena:

   | Campo | Valor |
   |---|---|
   | Sender email | `onboarding@resend.dev` |
   | Sender name | `HugzUp` |
   | Host | `smtp.resend.com` |
   | Port | `465` |
   | Username | `resend` |
   | Password | la clave `re_…` de Resend |

4. Pulsa **Save changes**.

> Mientras no tengamos dominio propio, `onboarding@resend.dev` **solo envía al email de tu cuenta de Resend**. Para la beta con más personas habrá que comprar un dominio (por ejemplo `hugzup.app`), verificarlo en Resend (**Domains → Add domain**) y cambiar el *Sender email* por algo como `hola@hugzup.app`.

### 3b. Cambiar las plantillas

1. Ve a **Authentication → Emails** (pestaña *Templates*).
2. En **Magic link** y en **Confirm signup**, pulsa la pestaña **Source** del cuerpo y sustituye el contenido por algo así:

   ```html
   <h2>Tu código de HugzUp</h2>
   <p>Escribe este código en la app para entrar:</p>
   <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px">{{ .Token }}</p>
   <p>Si no lo has pedido tú, ignora este email.</p>
   ```

   Lo importante es que aparezca `{{ .Token }}`.
3. Opcional: cambia también los asuntos, por ejemplo *"Tu código de HugzUp"*.

## 4. Conectar la app

1. En Supabase, ve a **Project Settings → API Keys** (o **Connect**) y copia:
   - la **Project URL** (`https://xxxx.supabase.co`)
   - la **publishable key** (empieza por `sb_publishable_…`). Si tu proyecto muestra la clave antigua **anon**, también vale.
2. En la carpeta `frontend`, copia el archivo `.env.example` y llámalo `.env`.
3. Rellénalo:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_xxxxxxxx
   ```

4. Reinicia la app limpiando la caché:

   ```
   npx expo start --clear
   ```

Ahora la app abre la pantalla de bienvenida: escribes tu email, recibes el código y creas tu perfil.

> `.env` **no se sube a GitHub** (está en `.gitignore`). Cada persona del equipo crea el suyo. La publishable key se puede tener en la app sin problema: la seguridad la ponen las reglas (RLS) de la base de datos. La **secret key** o **service_role** nunca debe ir en la app.

## Qué se guarda y qué no

| En Supabase | Solo en el móvil |
|---|---|
| Cuenta (email) y perfil | Chats (se borran a las 24 h) |
| Puntos HugzUp y Golden Hours | Recibos de abrazos |
| Solicitudes y encuentros | Mis abrazos (recuerdos) |
| Valoraciones, avales y denuncias | PIN de alarma |
| Ángel de la guarda (nombre y contacto) | Ubicación: nunca se pide |

## Problemas frecuentes

- **No llega el email:** mira en spam. Si sigue sin llegar, revisa el límite de envíos del punto 3.
- **"El código no es correcto":** los códigos caducan a la hora. Pide uno nuevo.
- **La app sigue en modo demo:** comprueba que el archivo se llama exactamente `.env`, que está dentro de `frontend` y que has reiniciado con `--clear`.
