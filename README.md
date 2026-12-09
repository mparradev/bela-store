# MIMO BAZAR

Tienda de ejemplo creada con Next.js App Router, React, TypeScript, Tailwind CSS 4, Drizzle ORM y Supabase.

## Requisitos

- Node.js 20.9 o posterior
- npm
- Un proyecto de Supabase

## Configurar Supabase

1. Crea un proyecto en Supabase.
2. En **Connect**, copia la cadena de conexión **Transaction pooler** (puerto `6543`) y reemplaza el marcador de contraseña por la contraseña de la base. Guárdala como `DATABASE_URL`.
3. Copia la URL del proyecto a `SUPABASE_URL` y configura una clave **Secret** de servidor como `SUPABASE_SECRET_KEY`. También se admite el nombre antiguo `SUPABASE_SERVICE_ROLE_KEY`. Nunca uses ni publiques esta clave en código del navegador.
4. En Storage, crea un bucket público llamado `product-images`. Las cargas y eliminaciones las realiza el servidor con la clave secreta; las imágenes de catálogo se sirven desde el CDN de Supabase.
5. Copia `.env.example` a `.env.local` y completa las variables, junto con `AUTH_SECRET`, `ADMIN_PASSWORD` y `NEXT_PUBLIC_WHATSAPP_NUMBER`.
6. Inicializa el esquema con `npm run db:migrate`. Para añadir los productos y categorías de demostración, ejecuta una sola vez `npm run db:seed`.

## Deploy en Vercel

1. Importa el repositorio en Vercel.
2. En **Project Settings ? Environment Variables**, configura (al menos en **Production**):
   - `DATABASE_URL` (Transaction pooler de Supabase, puerto 6543)
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`)
   - `AUTH_SECRET`
   - `ADMIN_PASSWORD`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`
   - (Opcional) `NEXT_PUBLIC_SITE_URL` � si lo omites, la app usa `https://${VERCEL_URL}` para `sitemap.xml` y `robots.txt`.
3. Guarda y vuelve a desplegar (Redeploy).

La portada y el cat�logo consultan Supabase; si la conexi�n falla, muestran un error en lugar de productos de demostraci�n. Las claves de API no sustituyen la contrase�a PostgreSQL de `DATABASE_URL`.
## Ejecutar localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Comandos de base de datos

- `npm run db:generate` — genera una migración SQL desde `db/schema.ts`.
- `npm run db:migrate` — aplica las migraciones de `supabase/migrations`.
- `npm run db:seed` — inserta los datos de demostración que falten.
- `npm run db:setup` — ejecuta migraciones y luego la carga de demostración.

La migración crea las tablas vacías; `db:seed` añade datos de muestra. Las filas existentes de otra base de datos no se importan automáticamente.

## Rutas

- `/` — portada y colecciones.
- `/productos` — búsqueda, categorías, disponibilidad y ordenamiento.
- `/productos/[slug]` — detalle del producto.
- `/carrito` — carrito local del navegador.
- `/checkout` — registra el pedido y prepara el mensaje de WhatsApp.
- `/admin` — administración protegida por `ADMIN_PASSWORD` y `AUTH_SECRET`.

Las imágenes cargadas se verifican y convierten a WebP (máximo 1600 × 1600 px) antes de almacenarse en Supabase Storage. Se aceptan JPG, PNG, WebP y AVIF de hasta 8 MB.

## Verificación

```bash
npm run lint
npm run typecheck
npm run build
```
