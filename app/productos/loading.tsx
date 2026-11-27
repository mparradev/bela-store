export default function ProductsLoading() {
  return <main className="wrap">
    <section className="catalog-loading" aria-live="polite" aria-busy="true">
      <p className="eyebrow">MIMO BAZAR</p>
      <h1>Productos</h1>
      <p>Estamos cargando el catálogo…</p>
      <div className="catalog-skeleton" aria-hidden="true"><div /><div /><div /></div>
    </section>
  </main>;
}
