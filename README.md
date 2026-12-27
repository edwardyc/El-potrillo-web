# La Fonda El Potrillo · sitio web

- `index.html`: página para clientes. De lunes a sábado muestra el **almuerzo de hoy** que carga el administrador; el domingo muestra la **carta**. Los pedidos se envían por WhatsApp al 302 642 5058.
- `admin.html`: panel del administrador (correo y clave) para cambiar el almuerzo de hoy, la carta del domingo (platos y precios) y las noticias que salen al abrir la página.
- `carta-base.js`: carta inicial que aparece en el panel mientras el administrador no guarde la suya. La página de clientes nunca la muestra.
- `config.js`: datos de Supabase.
- `supabase/schema.sql`: crea la tabla del menú y deja que todos la lean.
- `supabase/administrador.sql`: deja que solo el administrador la cambie.

## Puesta en marcha (una sola vez)

1. **Supabase** → proyecto nuevo → *SQL Editor* → pegar `supabase/schema.sql` → *Run*.
2. *Authentication → Sign In / Providers → Email*: desactivar **Allow new users to sign up** (así nadie más puede crearse cuenta).
3. *Authentication → Users → Add user*: crear el correo y la clave del administrador (marcar *Auto Confirm User*).
4. *SQL Editor*: poner ese correo en `supabase/administrador.sql`, pegarlo y *Run*.
5. *Settings → API*: copiar **Project URL** y **anon public key** en `config.js`.
6. **GitHub** → repositorio → *Settings → Pages* → *Deploy from a branch* → `main` / `(root)`.
   La página queda en `https://<usuario>.github.io/el-potrillo/` y el panel en `.../admin.html`.

## Uso diario

Si una opción cambia el precio del almuerzo, se escribe el precio completo entre paréntesis al final: `Carne a la plancha (18k)` cobra $18.000.

El administrador entra a `admin.html`, escribe las opciones del día (una por línea) y toca **Guardar menú**. Los clientes lo ven al recargar la página.

## Para que Supabase no pause el proyecto

El plan gratis de Supabase pausa los proyectos con poca actividad durante 7 días. `.github/workflows/mantener-supabase-activo.yml` lee el menú cada 4 horas para evitarlo; no cambia datos. Supabase no garantiza que baste: la única garantía es el plan Pro.

- **Si falla**, GitHub lo marca en rojo en la pestaña *Actions*. Si el proyecto está en pausa, se reanuda desde el panel de Supabase (*Resume project*).
- **GitHub desactiva las tareas programadas tras 60 días sin cambios en el repositorio** (editar el menú en el panel no cuenta). La copia semanal ayuda a evitarlo. Si pasa, se reactiva en *Actions → Mantener Supabase activo → Enable workflow*.

## Copia de seguridad del menú

Cada domingo a las 5:37 pm, `.github/workflows/copia-menu.yml` guarda el menú, la carta y las noticias vigentes en `respaldo/menu.json`. Si nada cambió, no guarda nada. Las copias anteriores quedan en el historial de ese archivo (*History*).

- **Hacer una copia ya:** *Actions → Copia semanal del menú → Run workflow*.
- **Recuperar la carta:** en Supabase, *Table Editor → menu_dia*, abrir la celda `carta`, pegar lo que hay en `"carta"` dentro de la copia y guardar. Los demás campos se recuperan igual.
