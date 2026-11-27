import Link from "next/link";
import { UserRound } from "lucide-react";
export default function AccountPage() { return <main className="wrap account-panel"><div className="notice-box"><UserRound /><h1>Mi cuenta</h1><p>El acceso de clientes y la administración de pedidos requieren configurar autenticación y una base de datos. Por ahora puedes explorar y probar el carrito de demostración.</p><Link className="button button-primary" href="/productos">Ir a la tienda</Link></div></main>; }
