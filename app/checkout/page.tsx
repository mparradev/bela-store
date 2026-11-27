import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
export default function CheckoutPage() { return <main className="wrap"><div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><Link href="/carrito">Carrito</Link><span>/</span><span>Checkout</span></div><CheckoutForm /></main>; }
