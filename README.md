# MIMO BAZAR

Storefront de demostración para un bazar boliviano, hecho con Next.js App Router, React, TypeScript, Tailwind CSS 4, Lucide y Zustand.

## Requisitos

- Node.js 20.9 o posterior
- npm

## Instalar y ejecutar en local

```bash
npm install
npm run setup:local
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). El catálogo de demostración carga 40 productos sin una base de datos ni credenciales externas. Las fotografías del demo provienen de Unsplash y requieren conexión a internet.

## Rutas

- `/` — portada y colecciones
- `/productos` — búsqueda, categorías, disponibilidad y ordenamiento; se sincronizan con parámetros de URL
- `/productos/mimo-1` — detalle de producto
- `/carrito` — carrito local persistido en el navegador
- `/checkout` — registra el pedido pendiente y abre WhatsApp para coordinar envío y pago
- `/admin` - private product management: create, edit, archive, restore, and search the inventory

`setup:local` crea `local.db` con tablas SQLite mediante libSQL y carga 8 categorías, 40 productos, banners y ajustes. Migraciones y seed son repetibles; el archivo de base local está ignorado por Git.

## Turso / libSQL

1. Instala y autentica la CLI de Turso (`turso auth login`).
2. Crea una base: `turso db create mimo-bazar`.
3. Copia la URL que devuelve `turso db show mimo-bazar --url` y genera un token con `turso db tokens create mimo-bazar`.
4. Define `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` en el entorno con esos valores. También se aceptan `DATABASE_URL` y `DATABASE_AUTH_TOKEN`.
5. Ejecuta `npm run db:migrate` para aplicar el esquema idempotente y `npm run db:seed` para cargar el catálogo demo cuando lo necesites.
6. `npm run db:generate` genera SQL versionable desde `db/schema.ts`; revisa el archivo generado antes de adoptarlo en un flujo de migración de producción.

En Vercel configura las variables desde Project Settings. Para entrar a `/admin`, define `ADMIN_PASSWORD` y `AUTH_SECRET` con valores propios. En local, copia `.env.example` a `.env.local`, completa esas variables y reinicia el servidor. Define también `NEXT_PUBLIC_WHATSAPP_NUMBER` con el número de la tienda en formato internacional y solo dígitos (por ejemplo, Bolivia: `591XXXXXXXX`). El checkout prepara el mensaje con productos, cantidades, totales y datos de contacto/entrega; el cliente lo envía desde WhatsApp y allí se coordinan el envío y el pago. Las imagenes se suben desde el formulario, se convierten a WebP con un maximo de 1600 x 1600 px y se guardan en `storage/product-images`; el endpoint publico es `/api/product-images/{uuid}.webp`. El original puede pesar hasta 8 MB (JPG, PNG, WebP o AVIF). En produccion, usa un volumen persistente para esa carpeta: el sistema de archivos local de Vercel no conserva uploads entre despliegues.

## Verificación

```bash
npm run lint
npm run typecheck
npm run build
```

## Alcance actual y configuración pendiente

Esta entrega es una base visual interactiva, no una tienda lista para cobrar. El catalogo y los productos nuevos se consultan desde libSQL con una alternativa de demostracion en memoria si no hay base disponible. La administracion de productos usa una contrasena compartida configurada por entorno; no hay gestion de usuarios administradores. Las imagenes se almacenan en el backend local y requieren almacenamiento persistente en produccion. El carrito se guarda en localStorage; el checkout registra pedidos pendientes con el detalle y datos ingresados, y abre WhatsApp para coordinar el pago directamente con la tienda. El carrito se vacía solo cuando el pedido quedó registrado. No hay pasarela de pagos ni descuento automático de inventario. Los botones de favoritos solo cambian su estado durante la vista actual. El número de WhatsApp, informacion comercial y politicas deben configurarse con datos reales antes de publicar.

Para completar un despliegue de producción se deberán conectar los servicios ya preparados (Turso/libSQL, Auth.js y Vercel Blob), implementar acciones de servidor para el catálogo y el checkout que validen inventario y precios, y confirmar los métodos de entrega y pago disponibles. No uses la página `/admin` como un panel protegido: aún no implementa autenticación.

Define `NEXT_PUBLIC_SITE_URL` con el dominio público al desplegar para generar sitemap y robots con la URL correcta.
