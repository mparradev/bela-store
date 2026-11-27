"use client";

import { useEffect } from "react";
import Link from "next/link";

export function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Error al cargar una ruta.", error);
  }, [error]);

  return <main className="wrap route-error" role="alert">
    <span className="eyebrow">MIMO BAZAR</span>
    <h1>No pudimos abrir esta página</h1>
    <p>Hubo un problema al cargar el contenido. Puedes intentarlo de nuevo o volver al inicio.</p>
    {error.digest && <small>Referencia: {error.digest}</small>}
    <div className="route-error-actions"><button className="button button-primary" onClick={() => reset()}>Intentar de nuevo</button><Link className="button button-outline" href="/">Volver al inicio</Link></div>
  </main>;
}
