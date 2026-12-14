# Informe programador — CalmaTEA MVP (14/12/2026)

## Hecho (decisiones 1 a 6)
- next.config.ts: `output: 'export'`, images sin optimizar. Los headers de seguridad pasaron a `public/_headers` (Cloudflare Pages).
- Borrados: proxy.ts, lib/supabase/{middleware,server}.ts, app/api/**, app/robots.txt y app/sitemap.xml (ahora en public/), app/subscription/**, lib/stripe/**, app/auth/callback/route.ts, vercel.json.
- Dependencias fuera: stripe, @stripe/stripe-js, next-pwa, @supabase/ssr. lib/supabase/client.ts ahora usa supabase-js directo (cliente único, sesión en localStorage).
- Pasadas a 'use client': app/dashboard/page.tsx, app/parents/page.tsx, history, reports (con try/catch y mensaje de error en pantalla).
- app/auth/callback/page.tsx (cliente: espera la sesión y manda a /dashboard; a los 8 s avisa).
- components/auth/AuthGuard.tsx, montado en app/layout.tsx: sin sesión -> /auth/login; sin compra (rpc es_comprador) -> /acceso-pendiente. Públicas: /, /auth/login, /auth/register, /auth/callback, /acceso-pendiente.
- app/acceso-pendiente/page.tsx: texto rioplatense, soporte@myaestudio.com (placeholder), botones reintentar y cerrar sesión.
- supabase/schema.sql: tabla compradores, función es_comprador() (security definer, compara email del JWT sin distinguir mayúsculas), todas las políticas exigen es_comprador(); se quitaron plan y columnas de Stripe de profiles.
- supabase/migracion_mvp.sql: idempotente (tabla, función, drop de columnas, drop/create de las 11 políticas).
- Sin premium: is_premium fuera de tipos, sounds y routines; sin candados ni banners en sonidos, rutinas, emergencia, dashboard, panel de padres y ajustes. Landing: bloque de precio reemplazado por «Todo incluido con tu compra». Textos «gratis» de login/registro ajustados.
- lib/sounds.ts: UTF-8 válido, emojis OK, no se tocó el encoding.
- .env.example reducido a las 2 variables públicas de Supabase. El registro usa window.location.origin (ya no NEXT_PUBLIC_APP_URL).

## Pruebas
- `npx tsc --noEmit` limpio. `npm run build` OK con variables de mentira: 15 rutas estáticas, `out/index.html` generado.

## Pendiente / dudoso
- SETUP.md, scripts/setup-env.mjs y README siguen hablando de Stripe/Vercel: no se tocaron.
- public/sw.js: sin cambios (ignora /api/, inofensivo); si se quiere forzar refresco de caché, subir su versión.
- Supabase: confirmar en el panel si el registro exige confirmar email (si sí, el callback aplica; la URL de redirección del dominio de Cloudflare debe estar en Auth > URL Configuration).
- Las políticas de profiles ya se referenciaban a sí mismas (recursión posible en «Parents can view child profiles»): preexistente, no tocado.
- Guardia solo del lado del cliente: la seguridad real es la RLS con es_comprador().
- Textos en español neutro («Toca», «Pulsa», «Elige») en páginas que no tocaba: no los voseé.
