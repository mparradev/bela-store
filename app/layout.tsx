import type { Metadata } from "next";
import Link from "next/link";
import { Camera, UsersRound, MessageCircle } from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { storeConfig } from "@/lib/store-config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${storeConfig.name} | Cosas bonitas para cada día`, template: `%s | ${storeConfig.name}` },
  description: "Descubre juguetes, mochilas, papelería, accesorios y regalos para hacer especial cada día. Envíos a todo Bolivia.",
  openGraph: { title: storeConfig.name, description: "Pequeñas cosas. Grandes sonrisas.", locale: "es_BO", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es" data-scroll-behavior="smooth"><body><StoreHeader />{children}<footer className="site-footer"><div className="wrap"><div className="footer-main">
    <div className="footer-about"><Link className="brand footer-brand" href="/"><span className="brand-mark">{storeConfig.monogram}</span><span>{storeConfig.name.split(" ")[0]}<span className="brand-light">{storeConfig.name.split(" ").slice(1).join(" ")}</span></span></Link><p>Pequeños detalles que hacen los días más bonitos. Encuentra algo especial para ti y para quienes quieres.</p><div className="social-links"><Link href="/contacto" aria-label="Instagram"><Camera size={16} /></Link><Link href="/contacto" aria-label="Redes sociales"><UsersRound size={16} /></Link><Link href="/contacto" aria-label="WhatsApp"><MessageCircle size={16} /></Link></div></div>
    <div className="footer-col"><b>Explora</b><Link href="/productos">Todos los productos</Link><Link href="/productos?categoria=Juguetes">Juguetes</Link><Link href="/productos?categoria=Mochilas">Mochilas</Link><Link href="/productos?categoria=Escolar">Escolar</Link></div>
    <div className="footer-col"><b>Te ayudamos</b><Link href="/envios">Envíos y entregas</Link><Link href="/pagos">Formas de pago</Link><Link href="/cambios">Cambios y devoluciones</Link><Link href="/contacto">Contáctanos</Link></div>
    <div className="footer-col"><b>Mi tienda</b><Link href="/cuenta">Mi cuenta</Link><Link href="/favoritos">Mis favoritos</Link><Link href="/carrito">Mi carrito</Link><Link href="/admin">Administración</Link></div>
  </div><div className="footer-bottom"><span>© 2026 MIMO BAZAR · Hecho con cariño en Bolivia</span><span>Precios expresados en bolivianos (Bs)</span></div></div></footer></body></html>;
}
