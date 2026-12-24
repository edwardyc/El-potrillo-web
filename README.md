# La Fonda El Potrillo · sitio web

- `index.html`: página para clientes. De lunes a sábado muestra el **almuerzo de hoy** que carga el administrador; el domingo muestra la **carta**. Los pedidos se envían por WhatsApp al 302 642 5058.
- `admin.html`: panel del administrador (correo y clave) para cambiar el almuerzo de hoy, la carta del domingo (platos y precios) y las noticias que salen al abrir la página.
- `carta-base.js`: carta inicial, usada hasta que el administrador guarde la suya.
- `config.js`: datos de Supabase.
- `supabase/schema.sql`: crea la tabla del menú y sus permisos.

## Puesta en marcha (una sola vez)

1. **Supabase** → proyecto nuevo → *SQL Editor* → pegar `supabase/schema.sql` → *Run*.
2. *Authentication → Sign In / Providers → Email*: desactivar **Allow new users to sign up** (así nadie más puede crearse cuenta).
3. *Authentication → Users → Add user*: crear el correo y la clave del administrador (marcar *Auto Confirm User*).
4. *Settings → API*: copiar **Project URL** y **anon public key** en `config.js`.
5. **GitHub** → repositorio → *Settings → Pages* → *Deploy from a branch* → `main` / `(root)`.
   La página queda en `https://<usuario>.github.io/el-potrillo/` y el panel en `.../admin.html`.

## Uso diario

El administrador entra a `admin.html`, escribe las opciones del día (una por línea) y toca **Guardar menú**. Los clientes lo ven al recargar la página.
