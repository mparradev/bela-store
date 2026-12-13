"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

export function CatalogBrowser({ products, categories, initial, total, page, totalPages }: { products: Product[]; categories: string[]; initial: { q?: string; categoria?: string; orden?: string; disponible?: string; ofertas?: string }; total: number; page: number; totalPages: number }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial.q ?? "");
  const [category, setCategory] = useState(initial.categoria ?? "");
  const [sort, setSort] = useState(initial.orden ?? "relevancia");
  const [onlyStock, setOnlyStock] = useState(initial.disponible === "1");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtered = useMemo(() => {
    const next = products.filter((p) => (!category || p.category.toLowerCase() === category.toLowerCase()) && (!onlyStock || p.stock > 0) && (!initial.ofertas || Boolean(p.oldPrice)) && (!query || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase())));
    if (sort === "precio-asc") next.sort((a, b) => a.price - b.price);
    if (sort === "precio-desc") next.sort((a, b) => b.price - a.price);
    if (sort === "novedades") next.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return next;
  }, [products, category, onlyStock, query, sort, initial.ofertas]);
  function update(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value); else next.delete(key);
    router.replace(`/productos?${next.toString()}`, { scroll: false });
  }
  return <div className="catalog-layout">
    <aside className={`catalog-sidebar ${filtersOpen ? "mobile-open" : ""}`}><h3>Filtrar produtos</h3><div className="filter-group"><h3>Categorias</h3>{categories.map((item) => <label key={item}><input type="radio" name="category" checked={category === item} onChange={() => { setCategory(category === item ? "" : item); update("categoria", category === item ? "" : item); }} />{item}</label>)}</div><div className="filter-group"><h3>Disponibilidade</h3><label><input type="checkbox" checked={onlyStock} onChange={(event) => { setOnlyStock(event.target.checked); update("disponible", event.target.checked ? "1" : ""); }} />Disponível</label></div><div className="filter-group"><h3>Compra segura</h3><p className="filter-note">Preços em bolivianos · Estoque sujeito à disponibilidade</p></div></aside>
    <div><div className="catalog-top"><div><div className="breadcrumbs"><Link href="/">Início</Link><span>/</span><span>Produtos</span>{category && <><span>/</span><span>{category}</span></>}</div><h1>{category || "Todos os produtos"}</h1><p>{total} produtos para descobrir</p></div><div className="catalog-controls"><label htmlFor="catalog-search"><Search size={14} /></label><input id="catalog-search" value={query} placeholder="Buscar" onChange={(event) => { setQuery(event.target.value); update("q", event.target.value); }} /><label className="sort-label" htmlFor="sort-products">Ordenar</label><select id="sort-products" value={sort} onChange={(event) => { setSort(event.target.value); update("orden", event.target.value); }}><option value="relevancia">Relevância</option><option value="novedades">Novidades</option><option value="precio-asc">Menor preço</option><option value="precio-desc">Maior preço</option></select><button type="button" className="mobile-filter" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={15} /> Filtros</button></div></div>
      {filtered.length ? <><div className="catalog-products">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>{totalPages > 1 && <nav className="pagination" aria-label="Paginação"><button disabled={page <= 1} onClick={() => update("page", String(page - 1))}>Anterior</button><span>Página {page} de {totalPages}</span><button disabled={page >= totalPages} onClick={() => update("page", String(page + 1))}>Próxima</button></nav>}</> : <div className="empty-state"><h2>Nenhum produto encontrado</h2><p>Tente outra busca ou categoria.</p><button className="button button-primary" onClick={() => { setQuery(""); setCategory(""); router.push("/productos"); }}>Ver tudo</button></div>}
    </div>
  </div>;
}
