import "server-only";
import { and, asc, count, desc, eq, gt, ilike, isNotNull, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categories, products, productImages } from "@/db/schema";
import type { Product } from "@/lib/products";

export type CatalogFilters = { q?: string; categoria?: string; orden?: string; disponible?: string; ofertas?: string; page?: string };
const pageSize = 20;
const databaseTimeoutMs = 5000;
const productFields = {
  id: products.id, slug: products.slug, name: products.name, category: categories.name,
  price: products.priceCents, oldPrice: products.compareAtCents,
  image: sql<string | null>`(select ${productImages.url} from ${productImages} where ${productImages.productId} = ${products.id} order by ${productImages.sortOrder}, ${productImages.id} limit 1)`,
  description: products.description, stock: products.stock, isNew: products.isNew, featured: products.featured,
};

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

function toProduct(row: { id: string; slug: string; name: string; category: string; price: number; oldPrice: number | null; image: string | null; description: string; stock: number; isNew: boolean; featured: boolean }): Product {
  return { id: row.id, slug: row.slug, name: row.name, category: row.category, price: row.price / 100, oldPrice: row.oldPrice ? row.oldPrice / 100 : undefined, image: row.image ?? "", description: row.description, stock: row.stock, isNew: row.isNew, featured: row.featured };
}

export async function getCategories() {
  return withDatabaseTimeout(db.select({ category: categories.name, image: categories.image }).from(categories).where(eq(categories.active, true)).orderBy(categories.sortOrder, categories.name));
}

export async function getFeaturedProducts() {
  const rows = await withDatabaseTimeout(db.select(productFields)
    .from(products).innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.status, "ACTIVE"), eq(products.featured, true))).orderBy(desc(products.createdAt)).limit(8));
  return rows.map(toProduct);
}

export async function getProduct(slug: string) {
  const [row] = await withDatabaseTimeout(db.select({ ...productFields, status: products.status })
    .from(products).innerJoin(categories, eq(products.categoryId, categories.id))
    .where(or(eq(products.slug, slug), eq(products.id, slug))).limit(1));
  return row?.status === "ACTIVE" ? toProduct(row) : undefined;
}

export async function getRelatedProducts(category: string, excludeId: string) {
  const rows = await withDatabaseTimeout(db.select(productFields)
    .from(products).innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(categories.name, category), ne(products.id, excludeId), eq(products.status, "ACTIVE"))).limit(4));
  return rows.map(toProduct);
}

export async function getCatalogPage(filters: CatalogFilters) {
  const currentPage = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const where: SQL[] = [eq(products.status, "ACTIVE")];
  if (filters.categoria) where.push(eq(categories.name, filters.categoria));
  if (filters.disponible === "1") where.push(gt(products.stock, 0));
  if (filters.ofertas) where.push(isNotNull(products.compareAtCents));
  if (filters.q?.trim()) {
    const term = `%${filters.q.trim()}%`;
    where.push(or(ilike(products.name, term), ilike(products.description, term), ilike(categories.name, term))!);
  }
  const predicate = and(...where);
  const order = filters.orden === "precio-asc" ? asc(products.priceCents)
    : filters.orden === "precio-desc" ? desc(products.priceCents)
      : filters.orden === "novedades" ? desc(products.isNew)
        : desc(products.featured);

  const [rows, countRows] = await withDatabaseTimeout(Promise.all([
    db.select(productFields)
      .from(products).innerJoin(categories, eq(products.categoryId, categories.id))
      .where(predicate).orderBy(order, asc(products.id)).limit(pageSize).offset((currentPage - 1) * pageSize),
    db.select({ value: count() }).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).where(predicate),
  ]));
  const total = countRows[0]?.value ?? 0;
  const mapped: Product[] = rows.map(toProduct);
  return { products: mapped, total, page: currentPage, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)), source: "database" as const };
}
