import Link from "next/link";
import { desc, eq, inArray, like, or } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, productImages, products } from "@/db/schema";
import { archiveProduct, createProduct, isAdminAuthenticated, loginAdmin, logoutAdmin, restoreProduct, updateProduct } from "@/app/admin/actions";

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
  if (error === "login") return "La contraseña no es correcta o falta configurar ADMIN_PASSWORD y AUTH_SECRET.";
  if (error === "auth") return "Tu sesión terminó. Ingresa de nuevo para continuar.";
  if (error === "fields") return "Revisa los campos: precio, stock, imagen y datos del producto.";
  if (error === "image") return "No se pudo procesar la imagen. Usa JPG, PNG, WebP o AVIF de hasta 8 MB.";
  if (error === "category") return "La categoría seleccionada ya no está disponible.";
  if (error === "save") return "No se pudo guardar. Verifica la conexión con la base de datos y vuelve a intentar.";
  if (error === "missing") return "Ese producto ya no existe. Actualiza la lista e intenta de nuevo.";
  return undefined;
}

function ProductForm({ categories: categoryRows, product }: { categories: Array<{ id: string; name: string }>; product?: AdminProduct }) {
  const action = product ? updateProduct : createProduct;
  const prefix = product ? "edit" : "new";
  return <form action={action} className="admin-form">
    {product && <input type="hidden" name="productId" value={product.id} />}
    <label htmlFor={`${prefix}-name`}>Nombre del producto</label><input id={`${prefix}-name`} name="name" required maxLength={140} defaultValue={product?.name} placeholder="Ej. Robot explorador" />
    <label htmlFor={`${prefix}-category`}>Categoría</label><select id={`${prefix}-category`} name="categoryId" required defaultValue={product?.categoryId ?? ""}><option value="" disabled>Selecciona una categoría</option>{categoryRows.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
    <div className="admin-form-row"><div><label htmlFor={`${prefix}-price`}>Precio (Bs)</label><input id={`${prefix}-price`} name="price" type="number" min="0.01" step="0.01" required defaultValue={product ? product.priceCents / 100 : undefined} placeholder="89.90" /></div><div><label htmlFor={`${prefix}-compare`}>Precio anterior (Bs)</label><input id={`${prefix}-compare`} name="compareAt" type="number" min="0.01" step="0.01" defaultValue={product?.compareAtCents ? product.compareAtCents / 100 : undefined} placeholder="Opcional" /></div></div>
    <div className="admin-form-row"><div><label htmlFor={`${prefix}-stock`}>Unidades en stock</label><input id={`${prefix}-stock`} name="stock" type="number" min="0" step="1" required defaultValue={product?.stock ?? 0} /></div><div><label htmlFor={`${prefix}-status`}>Visibilidad</label><select id={`${prefix}-status`} name="status" defaultValue={product?.status ?? "ACTIVE"}><option value="ACTIVE">Publicado</option><option value="DRAFT">Borrador</option><option value="ARCHIVED">Borrado</option></select></div></div>
    <label htmlFor={`${prefix}-image-file`}>{product ? "Reemplazar imagen (opcional)" : "Imagen del producto"}</label><input id={`${prefix}-image-file`} name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required={!product} />
    {product && <><input type="hidden" name="currentImageUrl" value={product.imageUrl} />{product.imageUrl && <a className="admin-current-image" href={product.imageUrl} target="_blank" rel="noreferrer">Ver imagen actual</a>}</>}
    <label htmlFor={`${prefix}-description`}>Descripción</label><textarea id={`${prefix}-description`} name="description" required maxLength={3000} defaultValue={product?.description} placeholder="Describe el producto, sus materiales y detalles." />
    <label className="admin-checkbox"><input name="featured" type="checkbox" defaultChecked={product?.featured ?? false} /> Destacar en la tienda</label><label className="admin-checkbox"><input name="isNew" type="checkbox" defaultChecked={product?.isNew ?? false} /> Marcar como novedad</label>
    <button className="button button-primary" type="submit">{product ? "Guardar cambios" : "Guardar producto"}</button>
    <small>Formatos JPG, PNG, WebP o AVIF. El servidor optimiza la imagen y limita el archivo original a 8 MB.</small>
    {product && <Link className="admin-cancel-edit" href="/admin">Cancelar edición</Link>}
  </form>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const query = await searchParams;
  const searchQuery = (Array.isArray(query.q) ? query.q[0] : query.q)?.trim() ?? "";
  const authenticated = await isAdminAuthenticated();
  const envReady = Boolean(process.env.ADMIN_PASSWORD && process.env.AUTH_SECRET);

  if (!authenticated) {
    return <main className="wrap account-panel admin-page"><section className="notice-box admin-login"><span className="eyebrow">PANEL PRIVADO</span><h1>Administración MIMO</h1><p>Ingresa la contraseña de administración para gestionar el catálogo.</p>
      {!envReady && <p className="admin-alert">Primero configura <code>ADMIN_PASSWORD</code> y <code>AUTH_SECRET</code> en tu archivo de entorno y reinicia el servidor.</p>}
      {errorMessage(query.error) && <p className="admin-alert" role="alert">{errorMessage(query.error)}</p>}
      <form action={loginAdmin} className="admin-form"><label htmlFor="admin-password">Contraseña</label><input id="admin-password" name="password" type="password" autoComplete="current-password" required disabled={!envReady} /><button className="button button-primary" type="submit" disabled={!envReady}>Entrar al panel</button></form>
      <Link className="text-link" href="/productos">Volver a la tienda</Link>
    </section></main>;
  }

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
      db.select({ id: products.id, name: products.name, sku: products.sku, priceCents: products.priceCents, compareAtCents: products.compareAtCents, stock: products.stock, status: products.status, categoryId: categories.id, category: categories.name, description: products.description, imageUrl: productImages.url, featured: products.featured, isNew: products.isNew }).from(products).innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(productImages, eq(productImages.productId, products.id)).where(searchQuery ? or(like(products.name, `%${searchQuery}%`), like(products.sku, `%${searchQuery}%`), like(categories.name, `%${searchQuery}%`)) : undefined).orderBy(desc(products.createdAt)),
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
    <div className="admin-heading"><div><span className="eyebrow">PANEL DE TIENDA</span><h1>Administración MIMO</h1><p>Agrega productos, actualiza sus datos y gestiona su publicación.</p></div><form action={logoutAdmin}><button className="button button-outline" type="submit">Cerrar sesión</button></form></div>
    {query.created && <p className="admin-success" role="status">Producto guardado.</p>}
    {query.updated && <p className="admin-success" role="status">Cambios guardados correctamente.</p>}
    {query.archived && <p className="admin-success" role="status">Producto borrado de la tienda. Puedes restaurarlo desde el inventario.</p>}
    {query.restored && <p className="admin-success" role="status">Producto restaurado y publicado.</p>}
    {errorMessage(query.error) && <p className="admin-alert" role="alert">{errorMessage(query.error)}</p>}
    {loadError && <p className="admin-alert" role="alert">No se pudo consultar la base de datos de la tienda. Verifica que Turso tenga las tablas creadas: descarga las variables de Vercel con <code>vercel env pull .env.local --environment=production</code> y ejecuta <code>npm run db:migrate</code>. Si la base está vacía, ejecuta también <code>npm run db:seed</code>.</p>}
    {query.edit && !selectedProduct && <p className="admin-alert" role="alert">No encontramos el producto para editar.</p>}

    <div className="admin-columns">
      <section className="checkout-form admin-card">
        <span className="eyebrow">CATÁLOGO</span><h2>{selectedProduct ? "Editar producto" : "Agregar producto"}</h2><p>{selectedProduct ? "Actualiza los datos del producto y guarda los cambios." : "Completa la información para agregar un producto a tu tienda."}</p>
        {categoryRows.length === 0 ? <p className="admin-alert">No hay categorías disponibles. Comprueba la conexión y el esquema de la base de datos de producción.</p> : <ProductForm categories={categoryRows} product={selectedProduct} />}
      </section>

      <section className="admin-card admin-inventory"><div className="admin-inventory-heading"><div><span className="eyebrow">INVENTARIO</span><h2>Productos ({inventoryTotal})</h2></div><Link className="text-link" href="/productos">Ver catálogo</Link></div>
        <form className="admin-inventory-search" action="/admin" method="get"><label className="sr-only" htmlFor="admin-inventory-search">Buscar por nombre, SKU o categoría</label><input id="admin-inventory-search" name="q" type="search" defaultValue={searchQuery} placeholder="Nombre, SKU o categoría" /><button className="button button-outline" type="submit">Buscar</button>{searchQuery && <Link href="/admin">Limpiar</Link>}</form>
        {inventory.length ? <div className="admin-product-list">{inventory.map((item) => <article className="admin-product-row" key={item.id}><div className="admin-product-thumb" role="img" aria-label={item.name} style={item.imageUrl ? { backgroundImage: `url("${item.imageUrl}")` } : undefined} /><div className="admin-product-details"><b>{item.name}</b><small>{item.category} · {item.sku}</small><small>{item.stock} unidades · {money.format(item.priceCents / 100)}</small><span className={`admin-status admin-status-${item.status.toLowerCase()}`}>{item.status === "ACTIVE" ? "Publicado" : item.status === "DRAFT" ? "Borrador" : "Borrado"}</span></div><div className="admin-product-actions"><Link className="admin-action-link" href={`/admin?edit=${encodeURIComponent(item.id)}`}>Editar</Link>{item.status === "ARCHIVED" ? <form action={restoreProduct}><input type="hidden" name="productId" value={item.id} /><button className="admin-action-link" type="submit">Restaurar</button></form> : <form action={archiveProduct}><input type="hidden" name="productId" value={item.id} /><button className="admin-action-link admin-delete-action" type="submit" aria-label={`Borrar ${item.name}`}>Borrar</button></form>}</div></article>)}</div> : <p className="admin-empty">{searchQuery ? `No encontramos productos para “${searchQuery}”.` : "Todavía no hay productos guardados."}</p>}
        {inventoryTotalPages > 1 && <nav className="admin-pagination" aria-label="Paginación del inventario">{inventoryPage > 1 ? <Link href={`/admin?${new URLSearchParams({ ...(searchQuery ? { q: searchQuery } : {}), inventoryPage: String(inventoryPage - 1) })}`}>Anterior</Link> : <span aria-disabled="true">Anterior</span>}<span>Página {inventoryPage} de {inventoryTotalPages}</span>{inventoryPage < inventoryTotalPages ? <Link href={`/admin?${new URLSearchParams({ ...(searchQuery ? { q: searchQuery } : {}), inventoryPage: String(inventoryPage + 1) })}`}>Siguiente</Link> : <span aria-disabled="true">Siguiente</span>}</nav>}
      </section>
    </div>
    <section className="admin-card admin-orders" id="pedidos"><div className="admin-inventory-heading"><div><span className="eyebrow">VENTAS</span><h2>Pedidos ({adminOrders.length}{adminOrders.length === 100 ? "+" : ""})</h2></div><small>Últimos 100 pedidos</small></div>
      {adminOrders.length ? <div className="admin-order-list">{adminOrders.map((order) => <article className="admin-order" key={order.id}><header><div><b>{order.orderNumber}</b><small>{new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" }).format(order.createdAt)}</small></div><span className="admin-status">Pendiente</span></header><div className="admin-order-customer"><b>{order.customerName}</b><small>{order.customerPhone} · {order.customerEmail}</small><small>{order.customerDepartment}, {order.customerCity} · {order.shippingAddress}</small>{order.shippingReference && <small>Referencia: {order.shippingReference}</small>}</div><div className="admin-order-items">{order.items.map((item) => <div key={`${order.id}-${item.sku}`}><span>{item.quantity} × {item.productName} <small>({item.sku})</small></span><b>{money.format(item.quantity * item.unitPriceCents / 100)}</b></div>)}</div><footer><span>Envío por confirmar</span><b>Total estimado: {money.format(order.subtotalCents / 100)}</b></footer></article>)}</div> : <p className="admin-empty">Todavía no hay pedidos registrados.</p>}
    </section>
  </main>;
}
