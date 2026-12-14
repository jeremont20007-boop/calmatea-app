# CalmaTEA — MVP 1.0.0 (14/12/2026)

App para chicos con autismo y sus familias: sonidos calmantes, rutinas visuales, botón de emergencia,
registro de emociones y panel para padres. Se vende por Hotmart, Impultienda y Toolky (la plataforma cobra).

## Decisiones (coordinador, 14/12/2026 — aprobadas por Jere: Supabase + Cloudflare Pages)
1. **Sitio estático** (`output: 'export'` en next.config) para Cloudflare Pages. Se van: `proxy.ts`,
   `lib/supabase/middleware.ts`, `lib/supabase/server.ts`, `app/api/**` (Stripe), `app/robots.txt` y
   `app/sitemap.xml` como route handlers (pasan a archivos en `public/`), `app/subscription/**`,
   `lib/stripe/**`, dependencias `stripe`, `@stripe/stripe-js`, `next-pwa` si no se usa.
2. **Supabase solo del lado del navegador** (`@supabase/supabase-js`, clave anon pública + RLS).
   Las páginas que hoy son de servidor pasan a `'use client'` y leen con el cliente del navegador.
   `app/auth/callback/route.ts` pasa a página cliente que procesa el código/hash y redirige.
3. **Acceso solo para compradores**: tabla `compradores(email text primary key, plataforma text, alta timestamptz)`.
   Función `es_comprador()` security definer = existe `auth.email()` en compradores. Las políticas RLS de
   todas las tablas de datos exigen `auth.uid() = user_id AND es_comprador()`. Jere carga los emails de
   cada venta (planilla o SQL). Quien se registra con otro email ve la pantalla «Acceso pendiente»
   con instrucciones (registrarse con el mismo email de la compra / escribir a soporte).
4. Guardia de sesión en el cliente: componente que, sin sesión, manda a `/auth/login`; sin compra, a `/acceso-pendiente`.
5. Variables públicas: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (en `.env.local`, nunca en git).
6. Premium/Stripe: se elimina el concepto; todo el contenido queda incluido en la compra.

## Fuera del MVP
Suscripción mensual, Android (TWA), alta automática por webhook de Hotmart/Impultienda.
