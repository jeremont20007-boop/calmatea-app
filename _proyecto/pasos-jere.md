# CalmaTEA — pasos de Jere para publicar (14/12/2026)

## 1. Supabase
1. Crear el proyecto (región: São Paulo, la más cercana; anotarla para la política de privacidad).
2. SQL Editor: pegar y correr `supabase/schema.sql` (base nueva) o `supabase/migracion_mvp.sql` (base existente).
3. Authentication > Providers > Email: dejar **Confirm email** activado.
4. Authentication > URL Configuration: Site URL = la URL de Cloudflare (ej. https://calmatea.pages.dev) y agregarla en Redirect URLs con `/auth/callback/`.
5. Project Settings > API: pasarle a Claude la **Project URL** y la **anon public key** (son públicas).

## 2. Zip y Cloudflare Pages
1. Claude corre `_proyecto\armar_zip.ps1` con esas dos claves y deja `calmatea-cloudflare.zip`.
2. Cloudflare (cuenta economia@): Workers & Pages > Crear > Pages > Subir recursos > proyecto `calmatea` > subir el zip. **[Jere]**
3. Probar: registrarse con un email cargado como comprador y con uno que no.

## 3. Alta de cada comprador
En SQL Editor, por cada venta:
`insert into compradores (email, plataforma) values (lower('mail@delcomprador.com'), 'hotmart');`

## 4. Plataformas (Hotmart, Impultienda, Toolky) — todo **[Jere]**
1. Crear cuenta / aceptar términos / datos de cobro.
2. Cargar el producto con los textos de `_proyecto\venta\textos-venta` (PDF/Word), con el precio definido.
3. Link de entrega o página de gracias: el mensaje de entrega del mismo documento (URL de Cloudflare).
4. Publicar.

## 5. Antes de vender
- Completar las marcas [REVISAR JERE] de la política de privacidad (región, plazos, vigencia).
- Confirmar precio, garantía de 7 días y mail de soporte.
- Evaluar inscribir la base en la AAIP (datos sensibles de menores).
