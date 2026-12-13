import Link from "next/link";
import { desc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, productImages, products } from "@/db/schema";
import { archiveProduct, createProduct, restoreProduct, updateProduct } from "@/app/admin/actions";

export const instant = false;

type AdminPageProps = { searchParams: Promise<{ error?: string; created?: string; updated?: string; archived?: string; restored?: string; edit?: string; q?: string | string[]; inventoryPage?: string }> };
type AdminProduct = {
  id: string;
  name: string;
  sku: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  categoryId: string;
  category: string;
  description: string;
  imageUrl: string;
  featured: boolean;
  isNew: boolean;
};
type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerDepartment: string;
  customerCity: string;
  shippingAddress: string;
  shippingReference: string | null;
  subtotalCents: number;
  status: string;
  createdAt: Date;
  items: Array<{ productName: string; sku: string; quantity: number; unitPriceCents: number }>;
};

const money = new Intl.NumberFormat("es-BO", { style: "currency", currency: "BOB" });
const inventoryPageSize = 10;

function errorMessage(error?: string) {
  if (error === "fields") return "Confira os campos: preço, estoque, imagem e dados do produto.";
  if (error === "image") return "Não foi possível processar a imagem. Use JPG, PNG, WebP ou AVIF de até 8 MB.";
  if (error === "category") return "A categoria selecionada não está mais disponível.";
  if (error === "save") return "Não foi possível salvar. Verifique a conexão com o banco de dados e tente novamente.";
  if (error === "missing") return "Esse produto não existe mais. Atualize a lista e tente novamente.";
  return undefined;
}

function ProductForm({ categories: categoryRows, product }: { categories: Array<{ id: string; name: string }>; product?: AdminProduct }) {
  const action = product ? updateProduct : createProduct;
  const prefix = product ? "edit" : "new";
  return <form action={action} className="admin-form">
    {product && <input type="hidden" name="productId" value={product.id} />}
    <label htmlFor={`${prefix}-name`}>Nome do produto</label><input id={`${prefix}-name`} name="name" required maxLength={140} defaultValue={product?.name} placeholder="Ex.: Robô explorador" />
    <label htmlFor={`${prefix}-category`}>Categoria</label><select id={`${prefix}-category`} name="categoryId" required defaultValue={product?.categoryId ?? ""}><option value="" disabled>Selecione una categoría</option>{categoryRows.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
    <div className="admin-form-row"><div><label htmlFor={`${prefix}-price`}>Preço (Bs)</label><input id={`${prefix}-price`} name="price" type="number" min="0.01" step="0.01" required defaultValue={product ? product.priceCents / 100 : undefined} placeholder="89.90" /></div><div><label htmlFor={`${prefix}-compare`}>Preço anterior (Bs)</label><input id={`${prefix}-compare`} name="compareAt" type="number" min="0.01" step="0.01" defaultValue={product?.compareAtCents ? product.compareAtCents / 100 : undefined} placeholder="Opcional" /></div></div>
    <div className="admin-form-row"><div><label htmlFor={`${prefix}-stock`}>Unidades em estoque</label><input id={`${prefix}-stock`} name="stock" type="number" min="0" step="1" required defaultValue={product?.stock ?? 0} /></div><div><label htmlFor={`${prefix}-status`}>Visibilidade</label><select id={`${prefix}-status`} name="status" defaultValue={product?.status ?? "ACTIVE"}><option value="ACTIVE">Publicado</option><option value="DRAFT">Rascunho</option><option value="ARCHIVED">Arquivado</option></select></div></div>
    <label htmlFor={`${prefix}-image-file`}>{product ? "Substituir imagem (opcional)" : "Imagem do produto"}</label><input id={`${prefix}-image-file`} name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required={!product} />
    {product && <><input type="hidden" name="currentImageUrl" value={product.imageUrl} />{product.imageUrl && <a className="admin-current-image" href={product.imageUrl} target="_blank" rel="noreferrer">Ver imagem atual</a>}</>}
    <label htmlFor={`${prefix}-description`}>Descrição</label><textarea id={`${prefix}-description`} name="description" required maxLength={3000} defaultValue={product?.description} placeholder="Descreva o produto, seus materiais e detalhes." />
    <label className="admin-checkbox"><input name="featured" type="checkbox" defaultChecked={product?.featured ?? false} /> Destacar na loja</label><label className="admin-checkbox"><input name="isNew" type="checkbox" defaultChecked={product?.isNew ?? false} /> Marcar como novidade</label>
    <button className="button button-primary" type="submit">{product ? "Salvar alterações" : "Salvar produto"}</button>
    <small>Formatos JPG, PNG, WebP ou AVIF. A imagem é otimizada e o arquivo original pode ter até 8 MB.</small>
    {product && <Link className="admin-cancel-edit" href="/admin">Cancelar edição</Link>}
  </form>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const query = await searchParams;
  const searchQuery = (Array.isArray(query.q) ? query.q[0] : query.q)?.trim() ?? "";
  let categoryRows: Array<{ id: string; name: string }> = [];
  let inventory: AdminProduct[] = [];
  let selectedProduct: AdminProduct | undefined;
  let adminOrders: AdminOrder[] = [];
  let inventoryTotal = 0;
  let inventoryPage = Math.max(1, Number.parseInt(String(query.inventoryPage ?? "1"), 10) || 1);
  let inventoryTotalPages = 1;
  let loadError = false;
  try {
    const [loadedCategories, loadedInventory, loadedOrders] = await Promise.all([
      db.select({ id: categories.id, name: categories.name }).from(categories).where(eq(categories.active, true)).orderBy(categories.sortOrder, categories.name),
      db.select({ id: products.id, name: products.name, sku: products.sku, priceCents: products.priceCents, compareAtCents: products.compareAtCents, stock: products.stock, status: products.status, categoryId: categories.id, category: categories.name, description: products.description, imageUrl: productImages.url, featured: products.featured, isNew: products.isNew }).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(productImages, eq(productImages.productId, products.id)).where(searchQuery ? or(ilike(products.name, `%${searchQuery}%`), ilike(products.sku, `%${searchQuery}%`), ilike(categories.name, `%${searchQuery}%`)) : undefined).orderBy(desc(products.createdAt)),
      db.select({ id: orders.id, orderNumber: orders.orderNumber, customerName: orders.customerName, customerEmail: orders.customerEmail, customerPhone: orders.customerPhone, customerDepartment: orders.customerDepartment, customerCity: orders.customerCity, shippingAddress: orders.shippingAddress, shippingReference: orders.shippingReference, subtotalCents: orders.subtotalCents, status: orders.status, createdAt: orders.createdAt }).from(orders).orderBy(desc(orders.createdAt)).limit(100),
    ]);
    categoryRows = loadedCategories;
    inventoryTotal = loadedInventory.length;
    inventoryTotalPages = Math.max(1, Math.ceil(loadedInventory.length / inventoryPageSize));
    inventoryPage = Math.min(inventoryPage, inventoryTotalPages);
    inventory = loadedInventory.slice((inventoryPage - 1) * inventoryPageSize, inventoryPage * inventoryPageSize).map((item) => ({ ...item, imageUrl: item.imageUrl ?? "" }));
    const loadedItems = loadedOrders.length ? await db.select({ orderId: orderItems.orderId, productName: orderItems.productName, sku: orderItems.sku, quantity: orderItems.quantity, unitPriceCents: orderItems.unitPriceCents }).from(orderItems).where(inArray(orderItems.orderId, loadedOrders.map((order) => order.id))) : [];
    adminOrders = loadedOrders.map((order) => ({ ...order, items: loadedItems.filter((item) => item.orderId === order.id) }));
    if (query.edit) {
      const editMatch = loadedInventory.find((item) => item.id === query.edit);
      if (editMatch) selectedProduct = { ...editMatch, imageUrl: editMatch.imageUrl ?? "" };
    }
  } catch (error) {
    console.error("No se pudo cargar la administración.", error);
    loadError = true;
  }

  return <main className="wrap account-panel admin-page">
    <div className="admin-heading"><div><span className="eyebrow">PAINEL DA LOJA</span><h1>Administração MIMO</h1><p>Adicione produtos, atualize seus dados e gerencie sua publicação.</p></div></div>
    {query.created && <p className="admin-success" role="status">Produto salvo.</p>}
    {query.updated && <p className="admin-success" role="status">Altera??es salvas com sucesso.</p>}
    {query.archived && <p className="admin-success" role="status">Produto arquivado. Voc? pode restaur?-lo no inventário.</p>}
    {query.restored && <p className="admin-success" role="status">Produto restaurado e publicado.</p>}
    {errorMessage(query.error) && <p className="admin-alert" role="alert">{errorMessage(query.error)}</p>}
    {loadError && <p className="admin-alert" role="alert">No se pudo consultar Supabase. Comprueba <code>DATABASE_URL</code> en las variables de entorno y aplica el esquema con <code>npm run db:migrate</code>.</p>}
    {query.edit && !selectedProduct && <p className="admin-alert" role="alert">Produto não encontrado para edição.</p>}

    <div className="admin-columns">
      <section className="checkout-form admin-card">
        <span className="eyebrow">CATÁLOGO</span><h2>{selectedProduct ? "Editar produto" : "Adicionar producto"}</h2><p>{selectedProduct ? "Atualize os dados do produto e salve as alterações." : "Completa la información para agregar un producto a tu tienda."}</p>
        {categoryRows.length === 0 ? <p className="admin-alert">Não há categorias disponíveis. Verifique a conexão e o esquema do banco de dados.</p> : <ProductForm categories={categoryRows} product={selectedProduct} />}
      </section>

      <section className="admin-card admin-inventory"><div className="admin-inventory-heading"><div><span className="eyebrow">ESTOQUE</span><h2>Produtos ({inventoryTotal})</h2></div><Link className="text-link" href="/productos">Ver catálogo</Link></div>
        <form className="admin-inventory-search" action="/admin" method="get"><label className="sr-only" htmlFor="admin-inventory-search">Buscar por nome, SKU ou categoria</label><input id="admin-inventory-search" name="q" type="search" defaultValue={searchQuery} placeholder="Nome, SKU ou categoria" /><button className="button button-outline" type="submit">Buscar</button>{searchQuery && <Link href="/admin">Limpar</Link>}</form>
        {inventory.length ? <div className="admin-product-list">{inventory.map((item) => <article className="admin-product-row" key={item.id}><div className="admin-product-thumb" role="img" aria-label={item.name} style={item.imageUrl ? { backgroundImage: `url("${item.imageUrl}")` } : undefined} /><div className="admin-product-details"><b>{item.name}</b><small>{item.category} · {item.sku}</small><small>{item.stock} unidades · {money.format(item.priceCents / 100)}</small><span className={`admin-status admin-status-${item.status.toLowerCase()}`}>{item.status === "ACTIVE" ? "Publicado" : item.status === "DRAFT" ? "Rascunho" : "Arquivado"}</span></div><div className="admin-product-actions"><Link className="admin-action-link" href={`/admin?edit=${encodeURIComponent(item.id)}`}>Editar</Link>{item.status === "ARCHIVED" ? <form action={restoreProduct}><input type="hidden" name="productId" value={item.id} /><button className="admin-action-link" type="submit">Restaurar</button></form> : <form action={archiveProduct}><input type="hidden" name="productId" value={item.id} /><button className="admin-action-link admin-delete-action" type="submit" aria-label={`Arquivar ${item.name}`}>Arquivar</button></form>}</div></article>)}</div> : <p className="admin-empty">{searchQuery ? `Nenhum produto encontrado para “${searchQuery}”.` : "Ainda não há produtos cadastrados."}</p>}
        {inventoryTotalPages > 1 && <nav className="admin-pagination" aria-label="Paginação del inventario">{inventoryPage > 1 ? <Link href={`/admin?${new URLSearchParams({ ...(searchQuery ? { q: searchQuery } : {}), inventoryPage: String(inventoryPage - 1) })}`}>Anterior</Link> : <span aria-disabled="true">Anterior</span>}<span>Página {inventoryPage} de {inventoryTotalPages}</span>{inventoryPage < inventoryTotalPages ? <Link href={`/admin?${new URLSearchParams({ ...(searchQuery ? { q: searchQuery } : {}), inventoryPage: String(inventoryPage + 1) })}`}>Próxima</Link> : <span aria-disabled="true">Próxima</span>}</nav>}
      </section>
    </div>
    <section className="admin-card admin-orders" id="pedidos"><div className="admin-inventory-heading"><div><span className="eyebrow">VENDAS</span><h2>Pedidos ({adminOrders.length}{adminOrders.length === 100 ? "+" : ""})</h2></div><small>Últimos 100 pedidos</small></div>
      {adminOrders.length ? <div className="admin-order-list">{adminOrders.map((order) => <article className="admin-order" key={order.id}><header><div><b>{order.orderNumber}</b><small>{new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" }).format(order.createdAt)}</small></div><span className="admin-status">Pendente</span></header><div className="admin-order-customer"><b>{order.customerName}</b><small>{order.customerPhone} · {order.customerEmail}</small><small>{order.customerDepartment}, {order.customerCity} · {order.shippingAddress}</small>{order.shippingReference && <small>Referência: {order.shippingReference}</small>}</div><div className="admin-order-items">{order.items.map((item) => <div key={`${order.id}-${item.sku}`}><span>{item.quantity} × {item.productName} <small>({item.sku})</small></span><b>{money.format(item.quantity * item.unitPriceCents / 100)}</b></div>)}</div><footer><span>Envio a confirmar</span><b>Total estimado: {money.format(order.subtotalCents / 100)}</b></footer></article>)}</div> : <p className="admin-empty">Ainda não há pedidos registrados.</p>}
    </section>
  </main>;
}
