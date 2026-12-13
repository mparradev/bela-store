import Link from "next/link";
import { UserRound } from "lucide-react";
export default function AccountPage() { return <main className="wrap account-panel"><div className="notice-box"><UserRound /><h1>Minha conta</h1><p>O acesso de clientes e o gerenciamento de pedidos exigem configuração. Por enquanto, explore a loja e experimente o carrinho de demonstração.</p><Link className="button button-primary" href="/productos">Ir para a loja</Link></div></main>; }
