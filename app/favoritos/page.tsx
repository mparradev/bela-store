import Link from "next/link";
import { Heart } from "lucide-react";
export default function FavoritesPage() { return <main className="wrap account-panel"><div className="notice-box"><Heart /><h1>Meus favoritos</h1><p>Salve aqui os itens de que você gosta enquanto explora a loja. Esta é uma demonstração da lista de favoritos.</p><Link className="button button-primary" href="/productos">Descobrir produtos</Link></div></main>; }
