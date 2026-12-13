"use client";

import { useState } from "react";
import { Heart, ShoppingBag, Check } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useCart } from "@/lib/cart";

export function AddToCart({ product }: { product: Product }) {
  const add = useCart((state) => state.add);
  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [added, setAdded] = useState(false);
  return <><div className="detail-actions"><select className="detail-qty" value={quantity} aria-label="Quantidade" onChange={(event) => setQuantity(Number(event.target.value))}>{Array.from({ length: Math.max(1, Math.min(8, product.stock)) }, (_, index) => <option value={index + 1} key={index}>{index + 1}</option>)}</select><button className="button button-primary" disabled={product.stock === 0} onClick={() => { for (let index = 0; index < quantity; index++) add(product); setAdded(true); window.setTimeout(() => setAdded(false), 1600); }}>{added ? <Check size={17} /> : <ShoppingBag size={17} />}{added ? "Adicionado ao carrinho" : "Adicionar ao carrinho"}</button><button className={`favorite-button detail-favorite ${favorite ? "selected" : ""}`} onClick={() => setFavorite(!favorite)} aria-label="Adicionar aos favoritos"><Heart fill={favorite ? "currentColor" : "none"} /></button></div>{added && <Link className="text-link" href="/carrito">Ver meu carrinho →</Link>}</>;
}
