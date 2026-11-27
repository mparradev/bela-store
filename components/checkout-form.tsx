"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { createCheckoutOrder } from "@/app/admin/actions";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

export function CheckoutForm() {
  const items = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clear);
  const [orderNumber, setOrderNumber] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const subtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!whatsappNumber || isSubmitting) return;

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const popup = window.open("about:blank", "_blank");
    setError("");
    setIsSubmitting(true);
    try {
      const result = await createCheckoutOrder({
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        department: String(form.get("department") ?? ""),
        city: String(form.get("city") ?? ""),
        address: String(form.get("address") ?? ""),
        reference: String(form.get("reference") ?? ""),
        items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      });

      if (!result.ok) {
        popup?.close();
        setError(result.error);
        return;
      }

      const value = (key: string) => String(form.get(key) ?? "").trim() || "No indicado";
      const productLines = result.items.map((item) =>
        `• ${item.name} (${item.sku}) — ${item.quantity} x ${formatPrice(item.unitPriceCents / 100)} = ${formatPrice(item.quantity * item.unitPriceCents / 100)}`,
      );
      const message = [
        `Hola, quiero continuar con el pedido ${result.orderNumber} en MIMO BAZAR:`,
        "",
        "PRODUCTOS",
        ...productLines,
        "",
        `Subtotal: ${formatPrice(result.subtotalCents / 100)}`,
        "Envío: por confirmar",
        `Total estimado: ${formatPrice(result.subtotalCents / 100)}`,
        "",
        "DATOS DE FACTURACIÓN Y ENTREGA",
        `Nombre completo: ${value("fullName")}`,
        `Teléfono: ${value("phone")}`,
        `Correo: ${value("email")}`,
        `Departamento: ${value("department")}`,
        `Ciudad: ${value("city")}`,
        `Dirección: ${value("address")}`,
        `Referencia: ${value("reference")}`,
        "",
        "Quedo pendiente para coordinar el costo de envío y las instrucciones de pago.",
      ].join("\n");

      clearCart();
      setOrderNumber(result.orderNumber);
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      if (popup) popup.location.href = whatsappUrl;
      else window.location.href = whatsappUrl;
    } catch {
      popup?.close();
      setError("No se pudo registrar el pedido. Tu carrito sigue intacto; intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderNumber) return <div className="order-confirm"><span className="checkmark"><CheckCircle2 /></span><span className="eyebrow">PEDIDO REGISTRADO</span><h1>Continúa en WhatsApp</h1><p>Tu pedido <b>{orderNumber}</b> se guardó en la tienda y se abrió WhatsApp con su detalle. Envíalo desde allí para coordinar el costo de envío y el pago.</p><Link className="button button-primary" href="/productos">Volver a la tienda</Link></div>;
  if (!items.length) return <div className="order-confirm"><h1>Tu carrito está vacío</h1><p>Agrega productos antes de continuar.</p><Link className="button button-primary" href="/productos">Explorar productos</Link></div>;

  return <div className="checkout-layout"><form className="checkout-form" onSubmit={handleSubmit}><span className="eyebrow">CASI LISTO</span><h1>Datos de entrega</h1><p>Completa tus datos. Al continuar, guardaremos tu pedido y abriremos WhatsApp para coordinar el pago.</p>{error && <p className="admin-alert" role="alert">{error}</p>}<label htmlFor="full-name">Nombre completo</label><input id="full-name" name="fullName" required autoComplete="name" placeholder="Tu nombre y apellido" /><div className="form-two"><div><label htmlFor="phone">Teléfono</label><input id="phone" name="phone" required autoComplete="tel" placeholder="700 00000" /></div><div><label htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="tu@correo.com" /></div></div><div className="form-two"><div><label htmlFor="department">Departamento</label><select id="department" name="department" required defaultValue=""><option value="" disabled>Selecciona</option>{["La Paz", "Santa Cruz", "Cochabamba", "Oruro", "Potosí", "Tarija", "Chuquisaca", "Beni", "Pando"].map((name) => <option key={name}>{name}</option>)}</select></div><div><label htmlFor="city">Ciudad</label><input id="city" name="city" required placeholder="Ciudad" /></div></div><label htmlFor="address">Dirección</label><input id="address" name="address" required autoComplete="street-address" placeholder="Calle, número y zona" /><label htmlFor="reference">Referencia (opcional)</label><textarea id="reference" name="reference" placeholder="Puntos de referencia para la entrega" /><div className="demo-banner">El pago se coordina directamente con la tienda por WhatsApp. No se realizará ningún cobro en esta página.</div>{whatsappNumber ? <button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando pedido…" : `Procesar pedido por WhatsApp · ${formatPrice(subtotal)}`}</button> : <><p role="status">WhatsApp aún no está configurado. Define NEXT_PUBLIC_WHATSAPP_NUMBER en .env.local con el número internacional de la tienda (solo dígitos, incluyendo el código de país).</p><button className="button button-primary" type="submit" disabled>WhatsApp no configurado</button></>}</form><aside className="checkout-summary"><h2>Tu selección</h2>{items.map(({ product, quantity }) => <div className="checkout-product" key={product.id}><span>{quantity} × {product.name}</span><b>{formatPrice(quantity * product.price)}</b></div>)}<div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div className="summary-line"><span>Envío</span><span>Por confirmar</span></div><div className="summary-line summary-total"><span>Total estimado</span><span>{formatPrice(subtotal)}</span></div><Link href="/carrito" className="text-link">Editar carrito</Link></aside></div>;
}
