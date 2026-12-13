import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, Truck, CreditCard, MessageCircle, ShieldCheck } from "lucide-react";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export const instant = false;

async function HomeCatalog() {
  const [categories, featured] = await Promise.all([getCategories(), getFeaturedProducts()]);
  return <>
    <section className="category-section wrap section-space"><div className="section-heading"><div><span className="eyebrow">UM UNIVERSO DE DETALHES</span><h2>Encontre seu <em>favorito</em></h2></div><Link className="text-link" href="/productos">Ver todas as categorias <ArrowRight size={16} /></Link></div><div className="category-grid">{categories.map((item, index) => <Link href={`/productos?categoria=${encodeURIComponent(item.category)}`} className={`category-tile cat-${index}`} key={item.category}><div className="category-photo" style={item.image ? { backgroundImage: `url('${item.image}')` } : undefined} /><span>{item.category}<ArrowUpRight size={15} /></span></Link>)}</div></section>
    <section className="featured-section section-space"><div className="wrap"><div className="section-heading"><div><span className="eyebrow">SELECIONADOS PARA VOCÊ</span><h2>Os mais <em>queridos</em></h2><p>Pequenas descobertas que tornam o dia mais especial.</p></div><Link className="button button-outline" href="/productos">Ver todos <ArrowRight size={16} /></Link></div><div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div></div></section>
  </>;
}

export default function Home() {
  return <main>
    <section className="hero wrap">
      <div className="hero-copy"><span className="eyebrow"><i /> COLEÇÃO PARA CADA DIA</span><h1>Pequenas coisas.<br /><em>Grandes sorrisos.</em></h1><p>Descubra detalhes bonitos, úteis e cheios de personalidade para você e para quem você ama.</p><div className="hero-buttons"><Link className="button button-primary" href="/productos">Explorar a loja <ArrowRight size={17} /></Link><Link className="text-link" href="/productos?categoria=Regalos">Ideias para presentear <ArrowUpRight size={16} /></Link></div><div className="hero-note"><span className="avatar-stack"><i>☺</i><i>♡</i><i>✿</i></span><span><b>Um mundo de coisas lindas</b><small>Descubra seus novos favoritos</small></span></div></div>
      <div className="hero-art"><div className="hero-photo" role="img" aria-label="Selección de accesorios y regalos bonitos" /><div className="hero-sticker">coisas<br />bonitas<br /><b>♡</b></div><div className="hero-caption"><span>NOVOS FAVORITOS</span><b>Um toque especial<br />para sua rotina</b></div><div className="hero-dot dot-one" /><div className="hero-dot dot-two" /></div>
    </section>
    <Suspense fallback={<p className="wrap">Cargando catálogo…</p>}><HomeCatalog /></Suspense>
    <section className="editorial wrap section-space"><div className="editorial-card editorial-travel"><div><span className="eyebrow">PRONTA PARA A AVENTURA</span><h2>Que cada viagem<br />conte uma história.</h2><p>Malas e itens essenciais para levar<br />o importante com você.</p><Link href="/productos?categoria=Maletas" className="button button-dark">Descobrir coleção <ArrowRight size={16} /></Link></div><div className="editorial-photo travel-photo" role="img" aria-label="Mala pronta para viajar" /></div><div className="editorial-card editorial-school"><div className="editorial-photo school-photo" role="img" aria-label="Materiais escolares coloridos" /><div><span className="eyebrow">VOLTA ÀS AULAS</span><h2>Ideias criativas,<br />dias incríveis.</h2><p>Cor e criatividade para<br />acompanhar cada aventura.</p><Link href="/productos?categoria=Escolar" className="text-link">Ver materiais escolares <ArrowRight size={16} /></Link></div></div></section>
    <section className="benefits wrap"><div><Truck /><span><b>Entregas em toda a Bolívia</b><small>Consulte cobertura e prazos</small></span></div><div><CreditCard /><span><b>Formas de pagamento</b><small>Opções para sua comodidade</small></span></div><div><MessageCircle /><span><b>Estamos aqui para ajudar</b><small>Atendimento próximo e gentil</small></span></div><div><ShieldCheck /><span><b>Compre com confiança</b><small>Informações claras em cada etapa</small></span></div></section>
  </main>;
}
