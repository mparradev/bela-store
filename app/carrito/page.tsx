import Link from "next/link";
import { CartPage } from "@/components/cart-page";
export default function CartRoute() { return <main className="wrap cart-main"><div className="breadcrumbs"><Link href="/">Início</Link><span>/</span><span>Meu carrinho</span></div><CartPage /></main>; }
