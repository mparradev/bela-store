import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog-browser";
import { getCatalogPage, getCategories, type CatalogFilters } from "@/lib/catalog";

export const metadata: Metadata = { title: "Productos", description: "Explora juguetes, mochilas, papelería, maletas, accesorios y regalos en MIMO BAZAR." };
export const instant = false;

async function ProductsContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const initial = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const [catalog, categories] = await Promise.all([getCatalogPage(initial as CatalogFilters), getCategories()]);
  return <CatalogBrowser products={catalog.products} categories={categories.map((item) => item.category)} initial={initial} total={catalog.total} page={catalog.page} totalPages={catalog.totalPages} />;
}

export default function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <main className="wrap"><Suspense fallback={<section className="catalog-loading" aria-live="polite" aria-busy="true"><p className="eyebrow">MIMO BAZAR</p><h1>Productos</h1><p>Estamos cargando el catálogo…</p><div className="catalog-skeleton" aria-hidden="true"><div /><div /><div /></div></section>}><ProductsContent searchParams={searchParams} /></Suspense></main>;
}
