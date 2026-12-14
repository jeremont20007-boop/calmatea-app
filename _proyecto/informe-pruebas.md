# Informe de pruebas: CalmaTEA (build estático `calmatea\out`)

Fecha: 14/12/2026. Probador: apps-tester (Haiku).
Servidor: `C:\Users\Usuario\AppData\Local\Temp\claude\s\526071298210\scratchpad\servir_out.py` en `http://localhost:8799` (imita URLs limpias de Cloudflare Pages: `/sounds` → `sounds.html`, 404 con `404.html`). Se usó este servidor y no `python -m http.server` porque ese no resuelve URLs limpias (`/sounds` daba 301 y `/sounds/` listado de directorio).
Datos: sin sesión (no hay Supabase). No se cargó ningún dato real.
Viewports: 375×812 (móvil) y escritorio (1024 de ancho en el panel).

## Tabla

| # | Prueba | Resultado | Detalle |
|---|---|---|---|
| 1 | Carga de `/` sin errores de consola | FALLA | Consola: 404 de prefetch RSC (`/auth/login/__next.auth.login.txt`, `/auth/register/__next.auth.register.txt`, etc.). No son de Supabase. El error del SW es del navegador integrado (ver fila 6). |
| 2 | `/dashboard`, `/sounds`, `/routines`, `/emergency`, `/parents` sin sesión → `/auth/login` | OK | 5/5 redirigen a `/auth/login` (escritorio). |
| 3 | `/auth/login`, `/auth/register`, `/acceso-pendiente`: layout y botones | OK con aviso | Sin scroll horizontal en 375 ni en 1024. Botones (Entrar, Crear cuenta, Ya compré, reintentar, Cerrar sesión) ≥44 px. Enlaces de texto (Registrate, Inicia sesión, soporte@) de 19 px de alto. |
| 3b | Portada `/`: botones ≥44 px | FALLA | «Entrar» 63×36 px y «Registrarme» 112×36 px, en móvil y escritorio. |
| 4 | Textos en inglés a la vista | OK con aviso | Ninguno en las pantallas visibles. «email» aparece en «Registrate con el email de tu compra» (uso aceptado). Bundle: la pantalla de error por defecto de Next muestra «Reload» y «Back» (chunk `3yiddnbtmgj46.js`); no se vio en pantalla. |
| 4b | Tuteo neutro / voseo consistente | FALLA leve | Mezcla: «Registrate» (voseo) y «Inicia sesión» (tuteo) en `/auth/register`; en la portada «Registrarme» y «Registrate». No hay «Toca/Pulsa/Elige». |
| 5 | Botón Atrás | OK | `/auth/login` → clic «Registrate» → `/auth/register` → Atrás → `/auth/login`. |
| 6 | Manifest y service worker | MANIFEST OK / SW NO VERIFICABLE | `manifest.json` 200 y válido (name, start_url, icons 192/512, theme_color). `sw.js` 200. El registro falla en el navegador integrado, también para un SW de prueba trivial servido por otro servidor: limitación del entorno, no del sitio. |
| 7 | Recargar ruta interna sin 404 | OK | `/sounds/` y recarga de `/auth/register` cargan. `/ruta-inexistente` responde HTTP 404 con `404.html`; la app igual lleva a `/auth/login` (ver nota). |

## Pasos para reproducir las fallas

1. **Fila 1 (404 de prefetch):** abrir `http://localhost:8799/auth/login` y leer la consola. Aparecen 404 para `/auth/login/__next.auth.login.txt` y `/auth/login/__next.auth.login.__PAGE__.txt`. En `out\auth\login\` no existen esos archivos (sí `__next.auth.txt` y el directorio `__next.auth`). Pasa igual en `/auth/register`. Causa probable: el export de Next no genera los payloads RSC con el nombre que pide el router. Verificar en Cloudflare antes de cerrar.
2. **Fila 3b (botones de 36 px):** con viewport 375×812, abrir `/` y medir `Entrar` y `Registrarme`: alto 36 px. Deberían ser ≥44 px.
3. **Fila 4b (tuteo):** `/auth/register`, texto «Inicia sesión» al pie. Unificar con voseo («Iniciá sesión») o con neutro según la norma del equipo.
4. **Fila 4 (Reload/Back):** forzar un error de render en una página (por ejemplo, romper un componente en dev) y ver si aparece la pantalla de Next en inglés. No se reprodujo en el build.

## Notas

- `/acceso-pendiente` sin sesión muestra la pantalla de «Acceso pendiente» en lugar de redirigir. Puede ser lo esperado (la pantalla se muestra tras el login), pero conviene confirmarlo cuando haya Supabase.
- `/ruta-inexistente` termina en `/auth/login`. Confirmar si es el comportamiento deseado para rutas inexistentes.
- No se pudo probar: contenido de `/dashboard`, `/sounds`, `/routines`, `/emergency`, `/parents` (requieren sesión), y la revisión de textos en inglés dentro de esas pantallas. Solo se revisaron los bundles y los HTML de shell.
- Tiempos: carga de `/` menor a 2 s (aproximado, no medido con herramienta).
- Navegador: se usó una sola pestaña. Se cierra al terminar. Viewport de escritorio restablecido.
