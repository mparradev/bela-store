import Link from "next/link";
import { CartPage } from "@/components/cart-page";
export default function CartRoute() { return <main className="wrap cart-main"><div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><span>Mi carrito</span></div><CartPage /></main>; }
