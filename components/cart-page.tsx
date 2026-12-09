"use client";

import Link from "next/link";
import { ShoppingBag, ArrowRight, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export function CartPage() {
  const { items, remove, setQuantity } = useCart();
  const subtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  if (items.length === 0) return <div className="cart-empty"><ShoppingBag /><h2>Tu carrito está esperando</h2><p>Explora la tienda y encuentra algo que te encante.</p><Link className="button button-primary" href="/productos">Explorar productos <ArrowRight size={15} /></Link></div>;
  return <div className="cart-layout"><div><h1>Mi carrito <span className="cart-count">({items.reduce((sum, line) => sum + line.quantity, 0)})</span></h1><div className="demo-banner">Los precios y el stock se confirmarán al realizar el pedido.</div>{items.map(({ product, quantity }) => <div className="cart-line" key={product.id}><Link href={`/productos/${product.slug ?? product.id}`} className="cart-thumb" style={{ backgroundImage: `url('${product.image}')` }} aria-label={product.name} /><div><Link href={`/productos/${product.slug ?? product.id}`}><h3>{product.name}</h3></Link><small>{product.category}</small><div className="cart-line-controls"><button aria-label="Restar unidad" onClick={() => setQuantity(product.id, quantity - 1)}>−</button><span>{quantity}</span><button aria-label="Sumar unidad" onClick={() => setQuantity(product.id, quantity + 1)}>+</button><button className="remove" onClick={() => remove(product.id)}><Trash2 size={13} /> Eliminar</button></div></div><strong>{formatPrice(product.price * quantity)}</strong></div>)}</div><aside className="cart-summary"><h2>Resumen del pedido</h2><div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div className="summary-line"><span>Envío</span><span>Se confirma después</span></div><div className="summary-line summary-total"><span>Total estimado</span><span>{formatPrice(subtotal)}</span></div><p>El costo de envío depende de la ciudad y se coordinará al confirmar el pedido.</p><Link className="button button-primary" href="/checkout">Continuar al checkout <ArrowRight size={15} /></Link><Link className="continue-shopping" href="/productos">Seguir comprando</Link></aside></div>;
}
