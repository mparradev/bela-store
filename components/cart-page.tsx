"use client";

import Link from "next/link";
import { ShoppingBag, ArrowRight, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export function CartPage() {
  const { items, remove, setQuantity } = useCart();
  const subtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  if (items.length === 0) return <div className="cart-empty"><ShoppingBag /><h2>Seu carrinho está esperando</h2><p>Explore a loja e encontre algo que você adore.</p><Link className="button button-primary" href="/productos">Explorar produtos <ArrowRight size={15} /></Link></div>;
  return <div className="cart-layout"><div><h1>Meu carrinho <span className="cart-count">({items.reduce((sum, line) => sum + line.quantity, 0)})</span></h1><div className="demo-banner">Os preços e o estoque serão confirmados ao fazer o pedido.</div>{items.map(({ product, quantity }) => <div className="cart-line" key={product.id}><Link href={`/productos/${product.slug ?? product.id}`} className="cart-thumb" style={{ backgroundImage: `url('${product.image}')` }} aria-label={product.name} /><div><Link href={`/productos/${product.slug ?? product.id}`}><h3>{product.name}</h3></Link><small>{product.category}</small><div className="cart-line-controls"><button aria-label="Diminuir quantidade" onClick={() => setQuantity(product.id, quantity - 1)}>−</button><span>{quantity}</span><button aria-label="Aumentar quantidade" onClick={() => setQuantity(product.id, quantity + 1)}>+</button><button className="remove" onClick={() => remove(product.id)}><Trash2 size={13} /> Remover</button></div></div><strong>{formatPrice(product.price * quantity)}</strong></div>)}</div><aside className="cart-summary"><h2>Resumo do pedido</h2><div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div className="summary-line"><span>Envio</span><span>Confirmado depois</span></div><div className="summary-line summary-total"><span>Total estimado</span><span>{formatPrice(subtotal)}</span></div><p>O custo do envio depende da cidade e será combinado na confirmação do pedido.</p><Link className="button button-primary" href="/checkout">Continuar para finalizar <ArrowRight size={15} /></Link><Link className="continue-shopping" href="/productos">Continuar comprando</Link></aside></div>;
}
