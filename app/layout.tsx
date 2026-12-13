import type { Metadata } from "next";
import Link from "next/link";
import { Camera, UsersRound, MessageCircle } from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { storeConfig } from "@/lib/store-config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${storeConfig.name} | Coisas bonitas para cada dia`, template: `%s | ${storeConfig.name}` },
  description: "Descubra brinquedos, mochilas, papelaria, acessórios e presentes para tornar cada dia especial. Entregas em toda a Bolívia.",
  openGraph: { title: storeConfig.name, description: "Pequenas coisas. Grandes sorrisos.", locale: "pt_BR", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" data-scroll-behavior="smooth"><body><StoreHeader />{children}<footer className="site-footer"><div className="wrap"><div className="footer-main">
    <div className="footer-about"><Link className="brand footer-brand" href="/"><span className="brand-mark">{storeConfig.monogram}</span><span>{storeConfig.name.split(" ")[0]}<span className="brand-light">{storeConfig.name.split(" ").slice(1).join(" ")}</span></span></Link><p>Pequenos detalhes que tornam os dias mais bonitos. Encontre algo especial para você e para quem você ama.</p><div className="social-links"><Link href="/contacto" aria-label="Instagram"><Camera size={16} /></Link><Link href="/contacto" aria-label="Redes sociais"><UsersRound size={16} /></Link><Link href="/contacto" aria-label="WhatsApp"><MessageCircle size={16} /></Link></div></div>
    <div className="footer-col"><b>Explora</b><Link href="/productos">Todos os produtos</Link><Link href="/productos?categoria=Juguetes">Juguetes</Link><Link href="/productos?categoria=Mochilas">Mochilas</Link><Link href="/productos?categoria=Escolar">Escolar</Link></div>
    <div className="footer-col"><b>Ajudamos você</b><Link href="/envios">Envios e entregas</Link><Link href="/pagos">Formas de pagamento</Link><Link href="/cambios">Trocas e devoluções</Link><Link href="/contacto">Fale conosco</Link></div>
    <div className="footer-col"><b>Minha loja</b><Link href="/cuenta">Minha conta</Link><Link href="/favoritos">Meus favoritos</Link><Link href="/carrito">Meu carrinho</Link><Link href="/admin">Administración</Link></div>
  </div><div className="footer-bottom"><span>© 2026 MIMO BAZAR · Hecho con cariño en Bolivia</span><span>Preços em bolivianos (Bs)</span></div></div></footer></body></html>;
}
