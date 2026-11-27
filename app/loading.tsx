export default function Loading() {
  return <main className="wrap route-loading" aria-live="polite" aria-busy="true">
    <span className="route-loading-mark">m</span>
    <p className="eyebrow">MIMO BAZAR</p>
    <h1>Un momento…</h1>
    <p>Estamos preparando esta página para ti.</p>
    <span className="route-spinner" role="progressbar" aria-label="Cargando contenido" />
  </main>;
}
