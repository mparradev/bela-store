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

      const value = (key: string) => String(form.get(key) ?? "").trim() || "Não informado";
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
        "Envio: a confirmar",
        `Total estimado: ${formatPrice(result.subtotalCents / 100)}`,
        "",
        "DATOS DE FACTURACIÓN Y ENTREGA",
        `Nome completo: ${value("fullName")}`,
        `Telefone: ${value("phone")}`,
        `Correo: ${value("email")}`,
        `Departamento: ${value("department")}`,
        `Cidade: ${value("city")}`,
        `Endereço: ${value("address")}`,
        `Referência: ${value("reference")}`,
        "",
        "Aguardo para combinar o frete e o pagamento.",
      ].join("\n");

      clearCart();
      setOrderNumber(result.orderNumber);
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      if (popup) popup.location.href = whatsappUrl;
      else window.location.href = whatsappUrl;
    } catch {
      popup?.close();
      setError("Não foi possível registrar o pedido. Seu carrinho continua intacto; tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderNumber) return <div className="order-confirm"><span className="checkmark"><CheckCircle2 /></span><span className="eyebrow">PEDIDO REGISTRADO</span><h1>Continue no WhatsApp</h1><p>Seu pedido <b>{orderNumber}</b> foi salvo na loja e o WhatsApp foi aberto com os detalhes. Envie a mensagem para combinar o frete e o pagamento.</p><Link className="button button-primary" href="/productos">Voltar à loja</Link></div>;
  if (!items.length) return <div className="order-confirm"><h1>Seu carrinho está vazio</h1><p>Adicione produtos antes de continuar.</p><Link className="button button-primary" href="/productos">Explorar produtos</Link></div>;

  return <div className="checkout-layout"><form className="checkout-form" onSubmit={handleSubmit}><span className="eyebrow">QUASE PRONTO</span><h1>Dados de entrega</h1><p>Preencha seus dados. Ao continuar, salvaremos seu pedido e abriremos o WhatsApp para combinar o pagamento.</p>{error && <p className="admin-alert" role="alert">{error}</p>}<label htmlFor="full-name">Nome completo</label><input id="full-name" name="fullName" required autoComplete="name" placeholder="Seu nome e sobrenome" /><div className="form-two"><div><label htmlFor="phone">Telefone</label><input id="phone" name="phone" required autoComplete="tel" placeholder="700 00000" /></div><div><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="tu@correo.com" /></div></div><div className="form-two"><div><label htmlFor="department">Departamento</label><select id="department" name="department" required defaultValue=""><option value="" disabled>Selecione</option>{["La Paz", "Santa Cruz", "Cochabamba", "Oruro", "Potosí", "Tarija", "Chuquisaca", "Beni", "Pando"].map((name) => <option key={name}>{name}</option>)}</select></div><div><label htmlFor="city">Cidade</label><input id="city" name="city" required placeholder="Cidade" /></div></div><label htmlFor="address">Endereço</label><input id="address" name="address" required autoComplete="street-address" placeholder="Rua, número e bairro" /><label htmlFor="reference">Referência (opcional)</label><textarea id="reference" name="reference" placeholder="Pontos de referência para a entrega" /><div className="demo-banner">O pagamento é combinado com a loja pelo WhatsApp. Nenhuma cobrança será feita nesta página.</div>{whatsappNumber ? <button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Salvando pedido…" : `Finalizar pedido pelo WhatsApp · ${formatPrice(subtotal)}`}</button> : <><p role="status">WhatsApp ainda não configurado. Configure o número internacional da loja.</p><button className="button button-primary" type="submit" disabled>WhatsApp não configurado</button></>}</form><aside className="checkout-summary"><h2>Sua seleção</h2>{items.map(({ product, quantity }) => <div className="checkout-product" key={product.id}><span>{quantity} × {product.name}</span><b>{formatPrice(quantity * product.price)}</b></div>)}<div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div className="summary-line"><span>Envio</span><span>A confirmar</span></div><div className="summary-line summary-total"><span>Total estimado</span><span>{formatPrice(subtotal)}</span></div><Link href="/carrito" className="text-link">Editar carrinho</Link></aside></div>;
}
