import Link from "next/link";
import { Heart } from "lucide-react";
export default function FavoritesPage() { return <main className="wrap account-panel"><div className="notice-box"><Heart /><h1>Mis favoritos</h1><p>Guarda aquí las cosas que te gustan mientras exploras la tienda. La lista de favoritos se encuentra disponible en esta vista de demostración.</p><Link className="button button-primary" href="/productos">Descubrir productos</Link></div></main>; }
