"use client";

import Link from "next/link";
import { Heart, Plus, Check } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { useCart } from "@/lib/cart";

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((state) => state.add);
  const [favorite, setFavorite] = useState(false);
  const [added, setAdded] = useState(false);
  function addToCart() { add(product); setAdded(true); window.setTimeout(() => setAdded(false), 1400); }
  return <article className="product-card">
    <div className="product-image-wrap">
      <Link href={`/productos/${product.slug ?? product.id}`} className="product-image" style={{ backgroundImage: `url('${product.image}')` }} aria-label={`Ver ${product.name}`} />
      {product.oldPrice && <span className="product-tag sale-tag">-{Math.round((1 - product.price / product.oldPrice) * 100)}%</span>}
      {product.isNew && !product.oldPrice && <span className="product-tag new-tag">Nuevo</span>}
      {product.stock === 0 && <span className="product-tag sold-tag">Agotado</span>}
      <button className={`favorite-button ${favorite ? "selected" : ""}`} aria-label={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"} onClick={() => setFavorite(!favorite)}><Heart size={18} fill={favorite ? "currentColor" : "none"} /></button>
      <button className="quick-add" disabled={product.stock === 0} onClick={addToCart}>{added ? <Check size={17} /> : <Plus size={17} />}<span>{added ? "Adicionado" : "Adicionar"}</span></button>
    </div>
    <div className="product-info"><p className="product-category">{product.category}</p><Link href={`/productos/${product.slug ?? product.id}`} className="product-name">{product.name}</Link><div className="price-line"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div></div>
  </article>;
}
