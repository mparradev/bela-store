import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
export default function CheckoutPage() { return <main className="wrap"><div className="breadcrumbs"><Link href="/">Início</Link><span>/</span><Link href="/carrito">Carrinho</Link><span>/</span><span>Checkout</span></div><CheckoutForm /></main>; }
