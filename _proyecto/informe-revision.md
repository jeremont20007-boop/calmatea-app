# Revisión commit 840b1e4 (rama calmatea) — 14/12/2026 (Claude, revisor)

Veredicto: **NO PUBLICAR**. Export estático limpio; la RLS no filtra datos entre usuarios, pero la app no guarda ni lee nada (recursión RLS) y falta todo lo de privacidad para datos de salud de menores.

## CRÍTICO
1. **Recursión RLS en profiles** — schema.sql:81 / migracion_mvp.sql:46. La política de SELECT en `profiles` consulta `profiles`. Postgres corta con `42P17 infinite recursion detected in policy for relation "profiles"`. Rompe todo SELECT en profiles y también las políticas de emotion_logs, sound_sessions y routine_progress, que consultan profiles.
   Escenario: la mamá compradora entra, toca «Ansioso», escribe la nota y toca Guardar. El `select id from profiles` falla, `profile` queda en null, el insert no corre (log-emotion/page.tsx:44) y la vuelve al dashboard sin aviso: la nota se pierde. Lo mismo pasa con el panel de padres, el historial, las rutinas y la emergencia. El informe del programador lo marcó como «preexistente, no tocado», pero bloquea la versión.
   Arreglo (agregarlo a migracion_mvp.sql y a schema.sql):
   ```sql
   create or replace function mi_perfil_id() returns uuid
   language sql stable security definer set search_path = public
   as $$ select id from public.profiles where user_id = auth.uid() $$;
   revoke execute on function mi_perfil_id() from public, anon;
   grant execute on function mi_perfil_id() to authenticated;
   drop policy if exists "Parents can view child profiles" on profiles;
   create policy "Parents can view child profiles" on profiles
     for select using (parent_id = mi_perfil_id() and es_comprador());
   ```
   En las políticas de los logs, reemplazar el `exists` anidado por
   `child_id = mi_perfil_id() or child_id in (select id from profiles where parent_id = mi_perfil_id())`.
   Probarlo con un usuario real del SQL editor: `set role authenticated; set request.jwt.claims = '{"sub":"<uid>","email":"<mail>"}'; select * from profiles;`.
2. **Privacidad (Ley 25.326, normas MyA, Play)**. Del dispositivo salen a Supabase el email, el nombre, la emoción del chico con TEA más una nota libre («¿Qué pasó?»), las sesiones de sonido marcadas `emergency` (episodios de crisis) y las rutinas. Son datos de salud de menores, o sea datos sensibles (art. 2 y 7). Faltan:
   - la página de privacidad: no hay `/privacidad` ni `privacidad.html`, y register/page.tsx:104 la menciona sin enlace;
   - el consentimiento expreso (checkbox) en el registro;
   - aclarar la región del proyecto Supabase (transferencia internacional, art. 12) y la inscripción de la base ante la AAIP;
   - poder borrar la cuenta y los datos desde la app (Play lo exige).
   Arreglo: privacidad.html pública, con su ruta en PUBLIC de AuthGuard.tsx:7 y enlazada desde el registro y la landing; checkbox obligatorio; botón «Borrar mi cuenta» (una RPC security definer que borra el perfil, porque los logs caen por cascade, más el usuario de auth). Evaluar no subir la nota libre o dejarla solo en el dispositivo (norma «procesar en el dispositivo»).

## IMPORTANTE
3. **Sin conexión, la emergencia no abre** — AuthGuard.tsx:24-29. El sw.js precachea /emergency, pero la guardia llama a `rpc('es_comprador')` en cada navegación y ante cualquier error manda a /auth/login.
   Escenario: el chico está en crisis y no hay señal. La madre abre la app instalada y cae en el login.
   Arreglo: guardar en localStorage que la cuenta ya fue validada como compradora y, si la RPC falla por red, dejar pasar. Mandar a login solo si no hay sesión, y en otro error mostrar «Reintentar».
4. **Falsa vuelta al login** — AuthGuard.tsx:28. Si la migración no se corrió (falta `es_comprador`) o hay un error 500, la usuaria logueada va al login, entra y vuelve al login. Es el mismo arreglo del punto 3: separar «sin sesión» de «error».
5. **Errores de escritura ignorados**: log-emotion/page.tsx:44-51, parents/settings/page.tsx:43-46 (muestra «Cambios guardados» aunque falle), routines/page.tsx:41-42 (muestra el toast antes del insert) y emergency/page.tsx:72 (el await bloquea el cierre sin red). Arreglo: chequear `error`, avisar y no navegar si falló. En emergencia, navegar primero y registrar después.
6. **Confirmación de email**: es_comprador() confía en el email del JWT. Si en Supabase está apagado «Confirm email», cualquiera que conozca el mail de una compradora puede registrarse primero, entrar sin comprar y dejarla afuera a ella («User already registered»). Arreglo: activar Confirm email y agregar el dominio de Cloudflare en Auth > URL Configuration. No lo pude verificar (está en el panel).
7. **Service worker viejo** — public/sw.js:1,36-46. Sirve primero lo que tiene en caché y el nombre `calmatea-v1` es fijo. Quien haya instalado una versión anterior sigue viendo la de premium/Stripe. Arreglo: subir a v2 y servir el HTML primero de la red. Además, en la línea 45 `caches.match('/') || new Response(...)` nunca llega al Response, porque una promesa siempre es verdadera.

## MENOR
8. schema.sql:158: `handle_new_user` es security definer sin `set search_path` y toma `role` de los metadatos del cliente (alguien puede registrarse como `admin`). Hoy no se usa para permisos. Fijar search_path y forzar 'parent'.
9. schema.sql:75: el UPDATE de profiles deja cambiar `role` y `parent_id` libremente. Restringir con un trigger o con grants por columna (`full_name`, `favorite_sound`).
10. compradores: la PK distingue mayúsculas, así que se pueden duplicar emails. Guardar en minúsculas (`check (email = lower(email))`); así la PK también sirve de índice.
11. es_comprador queda ejecutable por `anon` (grant por defecto a public). Devuelve false, así que no hay fuga, pero conviene `revoke ... from public, anon`.
12. schema.sql no es re-ejecutable (`create policy` y `create trigger` sin drop). Vale para una base nueva; para la existente se usa migracion_mvp.sql.
13. callback/page.tsx:14-17: con un link vencido (`#error=otp_expired`) espera 8 s para avisar. Leer el error del hash al montar.
14. sitemap.xml lista /auth/login y /auth/register, que robots.txt bloquea.
15. AuthGuard.tsx:23,26: `router.replace` no chequea `cancelled`. dashboard/page.tsx: `EmotionQuickLog childId` no se usa.
16. El contenido «pago» (sonidos y rutinas) es estático y público por URL; la guardia es solo del cliente. Alcanza para el MVP, pero conviene saberlo.

## Migración (migracion_mvp.sql)
- Es idempotente: if not exists, create or replace, drop policy if exists.
- Sí borra datos: las columnas plan y stripe_* (líneas 26-29). Antes de correrla, confirmar que no haya suscriptores activos, o respaldar con `create table profiles_bak as select id, plan, stripe_customer_id, stripe_subscription_id, subscription_status from profiles;`.
- No arregla la recursión del punto 1.

## Bien
- es_comprador: security definer, `search_path = public`, stable, email sin distinguir mayúsculas. compradores tiene RLS sin políticas, así que no se lee desde el navegador.
- Con la RLS actual, un usuario no puede leer ni escribir datos de otro: los inserts exigen `p.user_id = auth.uid()` y el UPDATE usa USING como check.
- Export estático: no quedan next/headers, cookies, route handlers ni @supabase/ssr; out/ generado con 15 rutas.

## No verificado
- No corrí el SQL contra una base: lo de la recursión sale del comportamiento conocido de Postgres.
- La configuración de Auth en Supabase y la región del proyecto.
- El build en Cloudflare.
- No hay app Android ni ficha de Play en esta versión.
