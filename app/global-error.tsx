"use client";

import { RouteError } from "@/components/route-error";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="es"><body><RouteError error={error} reset={reset} /></body></html>;
}
