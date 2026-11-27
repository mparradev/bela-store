import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog-browser";
import { getCatalogPage, type CatalogFilters } from "@/lib/catalog";

export const metadata: Metadata = { title: "Productos", description: "Explora juguetes, mochilas, papelería, maletas, accesorios y regalos en MIMO BAZAR." };
export const instant = false;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const initial = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const catalog = await getCatalogPage(initial as CatalogFilters);
  return <main className="wrap"><Suspense fallback={<div className="catalog-skeleton" aria-label="Cargando productos"><div /><div /><div /></div>}><CatalogBrowser products={catalog.products} initial={initial} total={catalog.total} page={catalog.page} totalPages={catalog.totalPages} /></Suspense></main>;
}
