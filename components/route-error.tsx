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
    <p>Houve um problema ao carregar o conteúdo. Tente novamente ou volte ao início.</p>
    {error.digest && <small>Referência: {error.digest}</small>}
    <div className="route-error-actions"><button className="button button-primary" onClick={() => reset()}>Tentar novamente</button><Link className="button button-outline" href="/">Voltar ao início</Link></div>
  </main>;
}
