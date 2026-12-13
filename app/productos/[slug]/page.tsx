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
  return <main className="wrap"><div className="breadcrumbs"><Link href="/">Início</Link><span>/</span><Link href={`/productos?categoria=${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span><span>{product.name}</span></div><section className="product-detail"><div className="detail-image" role="img" aria-label={product.name} style={{ backgroundImage: `url('${product.image}')` }} /><div className="detail-info"><span className="product-category">{product.category}</span><h1>{product.name}</h1><div className="detail-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div><p>{product.description}</p><p className="stock-note">{product.stock > 0 ? `Disponível · ${product.stock} em estoque` : "Esgotado temporariamente"}</p><AddToCart product={product} /><div className="detail-points"><div><Truck size={15} /> Entregas em toda a Bolívia · consulta cobertura</div><div><ShieldCheck size={15} /> Compra com informações claras</div><div><Heart size={15} /> Salve seus produtos favoritos</div></div><p className="demo-note">A disponibilidade e os preços serão confirmados ao fazer o pedido.</p></div></section><section className="section-space related-products"><div className="section-heading"><div><span className="eyebrow">MAIS PARA DESCOBRIR</span><h2>Você também pode <em>gostar</em></h2></div></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section></main>;
}
