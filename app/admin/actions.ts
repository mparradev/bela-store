"use server";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, productImages, products } from "@/db/schema";
import { removeProductImage, saveProductImage } from "@/lib/product-images";

const cookieName = "mimo_admin_session";

type CheckoutOrderInput = {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  city: string;
  address: string;
  reference: string;
  items: Array<{ productId: string; quantity: number }>;
};

export async function createCheckoutOrder(input: CheckoutOrderInput) {
  const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
  const fullName = clean(input?.fullName, 140);
  const email = clean(input?.email, 254);
  const phone = clean(input?.phone, 40);
  const department = clean(input?.department, 80);
  const city = clean(input?.city, 100);
  const address = clean(input?.address, 240);
  const reference = clean(input?.reference, 240);
  const cartItems = Array.isArray(input?.items) ? input.items : [];
  if (!fullName || !/^\S+@\S+\.\S+$/.test(email) || !phone || !department || !city || !address || cartItems.length < 1 || cartItems.length > 50) {
    return { ok: false as const, error: "Revisa tus datos e intenta nuevamente." };
  }
  const quantities = new Map<string, number>();
  for (const item of cartItems) {
    if (!item || typeof item.productId !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) {
      return { ok: false as const, error: "El carrito contiene productos o cantidades inválidas." };
    }
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  const productIds = [...quantities.keys()];
  try {
    const currentProducts = await db.select({ id: products.id, name: products.name, sku: products.sku, priceCents: products.priceCents, stock: products.stock, status: products.status })
      .from(products).where(inArray(products.id, productIds));
    if (currentProducts.length !== productIds.length || currentProducts.some((product) => product.status !== "ACTIVE" || (quantities.get(product.id) ?? 0) > product.stock)) {
      return { ok: false as const, error: "Algún producto ya no está disponible o no tiene suficiente stock. Actualiza tu carrito." };
    }

    const id = randomUUID();
    const orderNumber = `MB-${id.replaceAll("-", "").slice(0, 10).toUpperCase()}`;
    const subtotalCents = currentProducts.reduce((sum, product) => sum + product.priceCents * (quantities.get(product.id) ?? 0), 0);
    await db.transaction(async (tx) => {
      await tx.insert(orders).values({
        id, orderNumber, customerName: fullName, customerEmail: email, customerPhone: phone,
        customerDepartment: department, customerCity: city, shippingAddress: address, shippingReference: reference || null,
        subtotalCents, shippingCents: 0, totalCents: subtotalCents, paymentMethod: "WhatsApp",
      });
      await tx.insert(orderItems).values(currentProducts.map((product) => ({
        id: randomUUID(), orderId: id, productId: product.id, productName: product.name, sku: product.sku,
        quantity: quantities.get(product.id) ?? 0, unitPriceCents: product.priceCents,
      })));
    });
    revalidatePath("/admin");
    return {
      ok: true as const,
      orderNumber,
      subtotalCents,
      items: currentProducts.map((product) => ({
        name: product.name,
        sku: product.sku,
        quantity: quantities.get(product.id) ?? 0,
        unitPriceCents: product.priceCents,
      })),
    };
  } catch (error) {
    console.error("No se pudo guardar el pedido.", error);
    return { ok: false as const, error: "No se pudo registrar el pedido. Tu carrito sigue intacto; intenta nuevamente." };
  }
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function sessionToken() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update("mimo-admin-session-v1").digest("hex");
}

export async function isAdminAuthenticated() {
  const token = sessionToken();
  if (!token) return false;
  const cookieStore = await cookies();
  const cookie = cookieStore.get(cookieName)?.value;
  return Boolean(cookie && safeEqual(cookie, token));
}

export async function loginAdmin(formData: FormData) {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const token = sessionToken();
  const password = String(formData.get("password") ?? "");
  if (!expectedPassword || !token || !safeEqual(password, expectedPassword)) {
    redirect("/admin?error=login");
  }

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
  redirect("/admin");
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}

export async function createProduct(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin?error=auth");

  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const compareAt = String(formData.get("compareAt") ?? "").trim();
  const stock = Number(formData.get("stock"));
  const compareAtPrice = compareAt ? Number(compareAt) : null;

  if (!name || name.length > 140 || !description || description.length > 3000 || !categoryId ||
      !Number.isFinite(price) || price <= 0 || price > 10_000_000 ||
      !Number.isInteger(stock) || stock < 0 || stock > 1_000_000 ||
      (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price || compareAtPrice > 10_000_000))) {
    redirect("/admin?error=fields");
  }

  const uploadedFile = formData.get("imageFile");
  if (!(uploadedFile instanceof File) || uploadedFile.size === 0) redirect("/admin?error=image");
  let imageUrl: string;
  try {
    imageUrl = await saveProductImage(uploadedFile);
  } catch (error) {
    console.error("No se pudo procesar la imagen del producto.", error);
    redirect("/admin?error=image");
  }

  const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, categoryId)).limit(1);
  if (!category) redirect("/admin?error=category");

  const id = randomUUID();
  const slug = `${slugify(name) || "producto"}-${id.slice(0, 8)}`;
  const sku = `MIMO-${id.replaceAll("-", "").slice(0, 12).toUpperCase()}`;

  try {
    await db.transaction(async (tx) => {
      await tx.insert(products).values({
        id,
        categoryId,
        name,
        slug,
        sku,
        description,
        priceCents: Math.round(price * 100),
        compareAtCents: compareAtPrice === null ? null : Math.round(compareAtPrice * 100),
        stock,
        status: formData.get("status") === "DRAFT" ? "DRAFT" : "ACTIVE",
        featured: formData.get("featured") === "on",
        isNew: formData.get("isNew") === "on",
      });
      await tx.insert(productImages).values({ id: randomUUID(), productId: id, url: imageUrl, alt: name, sortOrder: 0 });
    });
  } catch (error) {
    await removeProductImage(imageUrl);
    console.error("No se pudo guardar el producto.", error);
    redirect("/admin?error=save");
  }

  revalidatePath("/admin");
  revalidatePath("/productos");
  revalidatePath("/");
  redirect("/admin?created=1");
}

function readProductInput(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const compareAtValue = String(formData.get("compareAt") ?? "").trim();
  const stock = Number(formData.get("stock"));
  const compareAtPrice = compareAtValue ? Number(compareAtValue) : null;
  if (!name || name.length > 140 || !description || description.length > 3000 || !categoryId ||
      !Number.isFinite(price) || price <= 0 || price > 10_000_000 ||
      !Number.isInteger(stock) || stock < 0 || stock > 1_000_000 ||
      (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price || compareAtPrice > 10_000_000))) return null;

  return { name, categoryId, description, price, compareAtPrice, stock };
}

export async function updateProduct(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin?error=auth");
  const id = String(formData.get("productId") ?? "");
  const values = readProductInput(formData);
  if (!id || !values) redirect("/admin?error=fields");

  const [existing] = await db.select({ id: products.id, slug: products.slug, imageUrl: productImages.url }).from(products).leftJoin(productImages, eq(productImages.productId, products.id)).where(eq(products.id, id)).limit(1);
  if (!existing) redirect("/admin?error=missing");
  const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, values.categoryId)).limit(1);
  if (!category) redirect("/admin?error=category");

  const uploadedFile = formData.get("imageFile");
  let newImageUrl: string | undefined;
  if (uploadedFile instanceof File && uploadedFile.size > 0) {
    try {
      newImageUrl = await saveProductImage(uploadedFile);
    } catch (error) {
      console.error("No se pudo procesar la imagen del producto.", error);
      redirect("/admin?error=image");
    }
  }
  const currentImageUrl = String(formData.get("currentImageUrl") ?? existing.imageUrl ?? "");
  const imageUrl = newImageUrl ?? currentImageUrl;
  if (!imageUrl || !(imageUrl.startsWith("/api/product-images/") || /^https?:\/\//i.test(imageUrl))) redirect("/admin?error=image");

  try {
    await db.transaction(async (tx) => {
      await tx.update(products).set({
        categoryId: values.categoryId,
        name: values.name,
        description: values.description,
        priceCents: Math.round(values.price * 100),
        compareAtCents: values.compareAtPrice === null ? null : Math.round(values.compareAtPrice * 100),
        stock: values.stock,
        status: formData.get("status") === "DRAFT" ? "DRAFT" : formData.get("status") === "ARCHIVED" ? "ARCHIVED" : "ACTIVE",
        featured: formData.get("featured") === "on",
        isNew: formData.get("isNew") === "on",
        updatedAt: new Date(),
      }).where(eq(products.id, id));
      await tx.delete(productImages).where(eq(productImages.productId, id));
      await tx.insert(productImages).values({ id: randomUUID(), productId: id, url: imageUrl, alt: values.name, sortOrder: 0 });
    });
  } catch (error) {
    if (newImageUrl) await removeProductImage(newImageUrl);
    console.error("No se pudo actualizar el producto.", error);
    redirect("/admin?error=save");
  }

  if (newImageUrl && existing.imageUrl) await removeProductImage(existing.imageUrl);

  revalidateProductPages(existing.slug);
  redirect("/admin?updated=1");
}

export async function archiveProduct(formData: FormData) {
  await changeProductStatus(formData, "ARCHIVED");
  redirect("/admin?archived=1");
}

export async function restoreProduct(formData: FormData) {
  await changeProductStatus(formData, "ACTIVE");
  redirect("/admin?restored=1");
}

async function changeProductStatus(formData: FormData, status: "ACTIVE" | "ARCHIVED") {
  if (!(await isAdminAuthenticated())) redirect("/admin?error=auth");
  const id = String(formData.get("productId") ?? "");
  if (!id) redirect("/admin?error=missing");
  const [existing] = await db.select({ id: products.id, slug: products.slug }).from(products).where(eq(products.id, id)).limit(1);
  if (!existing) redirect("/admin?error=missing");
  await db.update(products).set({ status, updatedAt: new Date() }).where(eq(products.id, id));
  revalidateProductPages(existing.slug);
}

function revalidateProductPages(slug: string) {
  revalidatePath("/admin");
  revalidatePath("/productos");
  revalidatePath(`/productos/${slug}`);
  revalidatePath("/");
}
