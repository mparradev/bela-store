import { loadEnvConfig } from "@next/env";
import { categories, products as productTable, productImages, banners, settings } from "@/db/schema";
import { categories as catalogCategories, products as catalogProducts } from "@/lib/products";
import { storeConfig } from "@/lib/store-config";

loadEnvConfig(process.cwd());

const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || !/^postgres(?:ql)?:\/\//i.test(url) || /\[SENSITIVE\]|\[YOUR-|<[^>]+>|TU_CONTRASE/i.test(url)) {
    throw new Error("Configura DATABASE_URL con la contraseña real de PostgreSQL de Supabase antes de cargar datos.");
  }

  const { db, pool } = await import("@/db/connection");
  try {
    for (const [index, item] of catalogCategories.entries()) {
      const id = `category-${slugify(item.category)}`;
      await db.insert(categories).values({ id, name: item.category, slug: slugify(item.category), image: item.image, sortOrder: index, active: true }).onConflictDoNothing();
    }

    for (const product of catalogProducts) {
      const categoryId = `category-${slugify(product.category)}`;
      await db.insert(productTable).values({
        id: product.id, categoryId, name: product.name, slug: product.id, sku: `MIMO-${product.id.slice(5).padStart(4, "0")}`,
        description: product.description, priceCents: product.price * 100, compareAtCents: product.oldPrice ? product.oldPrice * 100 : null,
        stock: product.stock, status: "ACTIVE", featured: Boolean(product.featured), isNew: Boolean(product.isNew),
      }).onConflictDoNothing();
      await db.insert(productImages).values({ id: `image-${product.id}`, productId: product.id, url: product.image, alt: product.name, sortOrder: 0 }).onConflictDoNothing();
    }

    const bannerData = [
      { id: "banner-back-to-school", title: "Ideas frescas, días geniales", description: "Color y creatividad para volver a clases.", image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85", href: "/productos?categoria=Escolar", active: true, sortOrder: 0 },
      { id: "banner-travel", title: "Que cada viaje cuente", description: "Maletas y esenciales para tu próxima aventura.", image: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=1200&q=85", href: "/productos?categoria=Maletas", active: true, sortOrder: 1 },
    ];
    for (const banner of bannerData) await db.insert(banners).values(banner).onConflictDoNothing();

    const settingData = [
      { key: "store.name", value: storeConfig.name }, { key: "store.currency", value: storeConfig.currencyCode },
      { key: "store.announcement", value: storeConfig.announcement }, { key: "store.contact", value: JSON.stringify(storeConfig.contact) },
    ];
    for (const setting of settingData) await db.insert(settings).values(setting).onConflictDoNothing();
    console.info(`Seed listo: ${catalogCategories.length} categorías y ${catalogProducts.length} productos.`);
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
