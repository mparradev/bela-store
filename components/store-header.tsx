"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Search, Heart, ShoppingBag, Menu, X, UserRound, ChevronDown, Settings2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { storeConfig } from "@/lib/store-config";

const links = ["Novedades", "Juguetes", "Mochilas", "Escolar", "Maletas", "Regalos"];

export function StoreHeader() {
  const [brandLead, ...brandRest] = storeConfig.name.split(" ");
  const count = useCart((state) => state.items.reduce((sum, line) => sum + line.quantity, 0));
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (query.trim()) next.set("q", query.trim()); else next.delete("q");
    router.push(`/productos?${next.toString()}`);
  }
  return <>
    <div className="promo">{storeConfig.announcement.split(" · ").map((message, index) => <span className="promo-message" key={message}>{index > 0 && <i>·</i>}{message}</span>)}</div>
    <header className="site-header">
      <div className="header-main wrap">
        <button className="icon-button mobile-menu" aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <Link className="brand" href="/" aria-label={`${storeConfig.name}, inicio`}><span className="brand-mark">{storeConfig.monogram}</span><span>{brandLead}<span className="brand-light">{brandRest.join(" ")}</span></span></Link>
        <form className="search-box" onSubmit={search}><Search size={19} /><input aria-label="Buscar produtos" placeholder="¿Qué estás buscando hoy?" value={query} onChange={(event) => setQuery(event.target.value)} /><button aria-label="Buscar"><span>Buscar</span></button></form>
        <div className="header-actions"><Link className="icon-button account" href="/cuenta" aria-label="Minha conta"><UserRound /><span>Minha conta</span></Link><Link className="icon-button" href="/favoritos" aria-label="Favoritos"><Heart /><span className="action-label">Favoritos</span></Link><Link className="icon-button cart-link" href="/carrito" aria-label={`Carrinho, ${count} productos`}><ShoppingBag /><span className="action-label">Carrinho</span>{count > 0 && <b className="count-badge">{count}</b>}</Link><Link className="icon-button admin-shortcut" href="/admin" aria-label="Abrir administração"><Settings2 /><span className="admin-label">Admin</span></Link></div>
      </div>
    <nav className={`category-nav ${menuOpen ? "open" : ""}`} aria-label="Categorias"><div className="wrap nav-inner"><Link href="/productos" className={pathname === "/productos" ? "active" : ""}>Tudo para você</Link>{links.map((link) => <Link key={link} href={link === "Novedades" ? "/productos?orden=novedades" : `/productos?categoria=${encodeURIComponent(link)}`}>{link}</Link>)}<Link href="/productos?ofertas=1" className="sale-nav">Ofertas <ChevronDown size={14} /></Link></div></nav>
    </header>
  </>;
}
