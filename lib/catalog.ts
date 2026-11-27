import "server-only";
import { and, asc, count, desc, eq, gt, isNotNull, like, ne, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categories, products, productImages } from "@/db/schema";
import { products as demoProducts, type Product } from "@/lib/products";

export type CatalogFilters = { q?: string; categoria?: string; orden?: string; disponible?: string; ofertas?: string; page?: string };
const pageSize = 20;
const databaseTimeoutMs = 5000;

async function withDatabaseTimeout<T>(query: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      query,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`La consulta superó ${databaseTimeoutMs} ms.`)), databaseTimeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function toProduct(row: { id: string; name: string; category: string; price: number; oldPrice: number | null; image: string | null; description: string; stock: number; isNew: boolean; featured: boolean }): Product {
  return { id: row.id, name: row.name, category: row.category, price: row.price / 100, oldPrice: row.oldPrice ? row.oldPrice / 100 : undefined, image: row.image ?? demoProducts.find((item) => item.id === row.id)?.image ?? "", description: row.description, stock: row.stock, isNew: row.isNew, featured: row.featured };
}

export async function getProduct(slug: string) {
  try {
    const [row] = await db.select({ id: products.id, name: products.name, category: categories.name, price: products.priceCents, oldPrice: products.compareAtCents, image: productImages.url, description: products.description, stock: products.stock, isNew: products.isNew, featured: products.featured, status: products.status })
      .from(products).innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(productImages, eq(productImages.productId, products.id))
      .where(eq(products.slug, slug)).limit(1);
    if (row) return row.status === "ACTIVE" ? toProduct(row) : undefined;
    return demoProducts.find((item) => item.id === slug);
  } catch (error) {
    console.error("No se pudo consultar el producto en libSQL.", error);
    return demoProducts.find((item) => item.id === slug);
  }
}

export async function getRelatedProducts(category: string, excludeId: string) {
  try {
    const rows = await db.select({ id: products.id, name: products.name, category: categories.name, price: products.priceCents, oldPrice: products.compareAtCents, image: productImages.url, description: products.description, stock: products.stock, isNew: products.isNew, featured: products.featured })
      .from(products).innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(productImages, eq(productImages.productId, products.id))
      .where(and(eq(categories.name, category), ne(products.id, excludeId), eq(products.status, "ACTIVE"))).limit(4);
    return rows.map(toProduct);
  } catch (error) {
    console.error("No se pudieron consultar productos relacionados en libSQL.", error);
    return demoProducts.filter((item) => item.category === category && item.id !== excludeId).slice(0, 4);
  }
}

export async function getCatalogPage(filters: CatalogFilters) {
  const currentPage = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const where: SQL[] = [eq(products.status, "ACTIVE")];
  if (filters.categoria) where.push(eq(categories.name, filters.categoria));
  if (filters.disponible === "1") where.push(gt(products.stock, 0));
  if (filters.ofertas) where.push(isNotNull(products.compareAtCents));
  if (filters.q?.trim()) {
    const term = `%${filters.q.trim()}%`;
    where.push(or(like(products.name, term), like(products.description, term), like(categories.name, term))!);
  }
  const predicate = and(...where);
  const order = filters.orden === "precio-asc" ? asc(products.priceCents)
    : filters.orden === "precio-desc" ? desc(products.priceCents)
      : filters.orden === "novedades" ? desc(products.isNew)
        : desc(products.featured);

  try {
    const [rows, countRows] = await withDatabaseTimeout(Promise.all([
      db.select({ id: products.id, name: products.name, category: categories.name, price: products.priceCents, oldPrice: products.compareAtCents, image: productImages.url, description: products.description, stock: products.stock, isNew: products.isNew, featured: products.featured })
        .from(products).innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(productImages, eq(productImages.productId, products.id))
        .where(predicate).orderBy(order, asc(productImages.sortOrder)).limit(pageSize).offset((currentPage - 1) * pageSize),
      db.select({ value: count() }).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(predicate),
    ]));
    const total = countRows[0]?.value ?? 0;
    const mapped: Product[] = rows.map(toProduct);
    return { products: mapped, total, page: currentPage, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)), source: "database" as const };
  } catch (error) {
    console.error("No se pudo leer el catálogo desde libSQL; se usará el catálogo demo en memoria.", error);
    const matches = demoProducts.filter((item) => (!filters.categoria || item.category === filters.categoria) && (filters.disponible !== "1" || item.stock > 0) && (!filters.ofertas || Boolean(item.oldPrice)) && (!filters.q || `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(filters.q.toLowerCase())));
    if (filters.orden === "precio-asc") matches.sort((a, b) => a.price - b.price);
    if (filters.orden === "precio-desc") matches.sort((a, b) => b.price - a.price);
    if (filters.orden === "novedades") matches.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    const start = (currentPage - 1) * pageSize;
    return { products: matches.slice(start, start + pageSize), total: matches.length, page: currentPage, pageSize, totalPages: Math.max(1, Math.ceil(matches.length / pageSize)), source: "demo" as const };
  }
}
