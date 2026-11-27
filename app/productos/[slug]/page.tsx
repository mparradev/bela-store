import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, Truck, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/products";
import { getProduct, getRelatedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { AddToCart } from "@/components/product-detail-actions";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  return { title: product?.name ?? "Producto", description: product?.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product.category, product.id);
  return <main className="wrap"><div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><Link href={`/productos?categoria=${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span><span>{product.name}</span></div><section className="product-detail"><div className="detail-image" role="img" aria-label={product.name} style={{ backgroundImage: `url('${product.image}')` }} /><div className="detail-info"><span className="product-category">{product.category}</span><h1>{product.name}</h1><div className="detail-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div><p>{product.description}</p><p className="stock-note">{product.stock > 0 ? `Disponible · ${product.stock} en stock de demostración` : "Agotado temporalmente"}</p><AddToCart product={product} /><div className="detail-points"><div><Truck size={15} /> Envíos a todo Bolivia · consulta cobertura</div><div><ShieldCheck size={15} /> Compra con información clara</div><div><Heart size={15} /> Guarda tus productos favoritos</div></div><p className="demo-note">Catálogo de demostración: disponibilidad y precios deben confirmarse al realizar un pedido real.</p></div></section><section className="section-space related-products"><div className="section-heading"><div><span className="eyebrow">MÁS PARA DESCUBRIR</span><h2>También te puede <em>gustar</em></h2></div></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section></main>;
}
