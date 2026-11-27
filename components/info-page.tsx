import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function InfoPage({ title, description }: { title: string; description: string }) {
  return <main className="wrap account-panel"><div className="notice-box"><span className="eyebrow">INFORMACIÓN DE LA TIENDA</span><h1>{title}</h1><p>{description}</p><p>Este proyecto todavía está en fase de demostración y no tiene datos de contacto, zonas de entrega ni políticas comerciales confirmadas. Antes de una compra real, MIMO BAZAR deberá publicar aquí sus condiciones definitivas.</p><Link className="text-link" href="/"><ArrowLeft size={15} /> Volver al inicio</Link></div></main>;
}
