import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, Truck, CreditCard, MessageCircle, ShieldCheck } from "lucide-react";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export const instant = false;

async function HomeCatalog() {
  const [categories, featured] = await Promise.all([getCategories(), getFeaturedProducts()]);
  return <>
    <section className="category-section wrap section-space"><div className="section-heading"><div><span className="eyebrow">UN UNIVERSO DE DETALLES</span><h2>Encuentra tu <em>favorito</em></h2></div><Link className="text-link" href="/productos">Ver todas las categorías <ArrowRight size={16} /></Link></div><div className="category-grid">{categories.map((item, index) => <Link href={`/productos?categoria=${encodeURIComponent(item.category)}`} className={`category-tile cat-${index}`} key={item.category}><div className="category-photo" style={item.image ? { backgroundImage: `url('${item.image}')` } : undefined} /><span>{item.category}<ArrowUpRight size={15} /></span></Link>)}</div></section>
    <section className="featured-section section-space"><div className="wrap"><div className="section-heading"><div><span className="eyebrow">SELECCIONADOS PARA TI</span><h2>Los más <em>queridos</em></h2><p>Esos pequeños hallazgos que hacen el día más especial.</p></div><Link className="button button-outline" href="/productos">Ver todos <ArrowRight size={16} /></Link></div><div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div></div></section>
  </>;
}

export default function Home() {
  return <main>
    <section className="hero wrap">
      <div className="hero-copy"><span className="eyebrow"><i /> COLECCIÓN PARA CADA DÍA</span><h1>Pequeñas cosas.<br /><em>Grandes sonrisas.</em></h1><p>Descubre detalles bonitos, útiles y llenos de personalidad para ti y para quienes más quieres.</p><div className="hero-buttons"><Link className="button button-primary" href="/productos">Explorar tienda <ArrowRight size={17} /></Link><Link className="text-link" href="/productos?categoria=Regalos">Ideas para regalar <ArrowUpRight size={16} /></Link></div><div className="hero-note"><span className="avatar-stack"><i>☺</i><i>♡</i><i>✿</i></span><span><b>Un mundo de cosas lindas</b><small>Descubre tus nuevos favoritos</small></span></div></div>
      <div className="hero-art"><div className="hero-photo" role="img" aria-label="Selección de accesorios y regalos bonitos" /><div className="hero-sticker">cosas<br />bonitas<br /><b>♡</b></div><div className="hero-caption"><span>NUEVOS FAVORITOS</span><b>Un toque especial<br />para tu rutina</b></div><div className="hero-dot dot-one" /><div className="hero-dot dot-two" /></div>
    </section>
    <Suspense fallback={<p className="wrap">Cargando catálogo…</p>}><HomeCatalog /></Suspense>
    <section className="editorial wrap section-space"><div className="editorial-card editorial-travel"><div><span className="eyebrow">LISTA PARA LA AVENTURA</span><h2>Que cada viaje<br />cuente una historia.</h2><p>Maletas y esenciales para llevar<br />lo importante contigo.</p><Link href="/productos?categoria=Maletas" className="button button-dark">Descubrir colección <ArrowRight size={16} /></Link></div><div className="editorial-photo travel-photo" role="img" aria-label="Maleta lista para viajar" /></div><div className="editorial-card editorial-school"><div className="editorial-photo school-photo" role="img" aria-label="Útiles escolares coloridos" /><div><span className="eyebrow">VUELTA A CLASES</span><h2>Ideas frescas,<br />días geniales.</h2><p>Color y creatividad para<br />acompañar cada aventura.</p><Link href="/productos?categoria=Escolar" className="text-link">Ver útiles escolares <ArrowRight size={16} /></Link></div></div></section>
    <section className="benefits wrap"><div><Truck /><span><b>Envíos a todo Bolivia</b><small>Consulta cobertura y tiempos</small></span></div><div><CreditCard /><span><b>Formas de pago</b><small>Opciones para tu comodidad</small></span></div><div><MessageCircle /><span><b>Estamos para ayudarte</b><small>Atención cercana y amable</small></span></div><div><ShieldCheck /><span><b>Compra con confianza</b><small>Información clara en cada paso</small></span></div></section>
  </main>;
}
