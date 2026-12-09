import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

const created = () => timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow();
const updated = () => timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow();

export const userRole = pgEnum("user_role", ["ADMIN", "CUSTOMER"]);
export const productStatus = pgEnum("product_status", ["DRAFT", "ACTIVE", "ARCHIVED"]);
export const paymentStatus = pgEnum("payment_status", ["PENDING", "PAID", "FAILED", "REFUNDED"]);
export const orderStatus = pgEnum("order_status", ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"]);

export const users = pgTable("users", {
  id: text("id").primaryKey(), name: text("name").notNull(), email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { withTimezone: true, mode: "date" }), image: text("image"), passwordHash: text("password_hash"),
  role: userRole("role").notNull().default("CUSTOMER"), createdAt: created(), updatedAt: updated(),
}, (t) => [index("users_email_idx").on(t.email)]);

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(), userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), provider: text("provider").notNull(), providerAccountId: text("provider_account_id").notNull(),
  refreshToken: text("refresh_token"), accessToken: text("access_token"), expiresAt: integer("expires_at"), tokenType: text("token_type"),
  idToken: text("id_token"), sessionState: text("session_state"), createdAt: created(),
}, (t) => [uniqueIndex("accounts_provider_idx").on(t.provider, t.providerAccountId)]);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(), userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { withTimezone: true, mode: "date" }).notNull(), createdAt: created(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(), token: text("token").notNull().unique(),
  expires: timestamp("expires", { withTimezone: true, mode: "date" }).notNull(),
}, (t) => [uniqueIndex("verification_token_idx").on(t.identifier, t.token)]);

export const categories = pgTable("categories", {
  id: text("id").primaryKey(), name: text("name").notNull(), slug: text("slug").notNull().unique(),
  description: text("description"), image: text("image"),
  parentId: text("parent_id").references((): AnyPgColumn => categories.id, { onDelete: "set null" }),
  sortOrder: integer("sort_order").notNull().default(0), active: boolean("active").notNull().default(true),
  createdAt: created(), updatedAt: updated(),
}, (t) => [index("categories_parent_idx").on(t.parentId)]);

export const brands = pgTable("brands", {
  id: text("id").primaryKey(), name: text("name").notNull().unique(), slug: text("slug").notNull().unique(), createdAt: created(),
});

export const products = pgTable("products", {
  id: text("id").primaryKey(), categoryId: text("category_id").notNull().references(() => categories.id),
  brandId: text("brand_id").references(() => brands.id, { onDelete: "set null" }), name: text("name").notNull(),
  slug: text("slug").notNull().unique(), sku: text("sku").notNull().unique(), description: text("description").notNull(),
  priceCents: integer("price_cents").notNull(), compareAtCents: integer("compare_at_cents"),
  stock: integer("stock").notNull().default(0), status: productStatus("status").notNull().default("ACTIVE"),
  featured: boolean("featured").notNull().default(false), isNew: boolean("is_new").notNull().default(false),
  createdAt: created(), updatedAt: updated(),
}, (t) => [index("products_category_idx").on(t.categoryId), index("products_status_idx").on(t.status), index("products_price_idx").on(t.priceCents)]);

export const productImages = pgTable("product_images", {
  id: text("id").primaryKey(), productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(), alt: text("alt").notNull(), sortOrder: integer("sort_order").notNull().default(0), createdAt: created(),
}, (t) => [index("product_images_product_idx").on(t.productId)]);

export const productVariants = pgTable("product_variants", {
  id: text("id").primaryKey(), productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(), value: text("value").notNull(), sku: text("sku").notNull().unique(),
  stock: integer("stock").notNull().default(0), priceDeltaCents: integer("price_delta_cents").notNull().default(0), createdAt: created(),
}, (t) => [index("product_variants_product_idx").on(t.productId)]);

export const favorites = pgTable("favorites", {
  id: text("id").primaryKey(), userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }), createdAt: created(),
}, (t) => [uniqueIndex("favorites_user_product_idx").on(t.userId, t.productId)]);

export const addresses = pgTable("addresses", {
  id: text("id").primaryKey(), userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(), phone: text("phone").notNull(), department: text("department").notNull(),
  city: text("city").notNull(), address: text("address").notNull(), reference: text("reference"),
  isDefault: boolean("is_default").notNull().default(false), createdAt: created(), updatedAt: updated(),
}, (t) => [index("addresses_user_idx").on(t.userId)]);

export const orders = pgTable("orders", {
  id: text("id").primaryKey(), orderNumber: text("order_number").notNull().unique(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }), customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(), customerPhone: text("customer_phone").notNull(),
  customerDepartment: text("customer_department").notNull().default(""), customerCity: text("customer_city").notNull().default(""),
  shippingAddress: text("shipping_address").notNull(), shippingReference: text("shipping_reference"),
  subtotalCents: integer("subtotal_cents").notNull(), shippingCents: integer("shipping_cents").notNull().default(0),
  totalCents: integer("total_cents").notNull(), paymentMethod: text("payment_method").notNull(),
  paymentStatus: paymentStatus("payment_status").notNull().default("PENDING"), status: orderStatus("status").notNull().default("PENDING"),
  inventoryRestoredAt: timestamp("inventory_restored_at", { withTimezone: true, mode: "date" }), createdAt: created(), updatedAt: updated(),
}, (t) => [index("orders_user_idx").on(t.userId), index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)]);

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(), orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").references(() => products.id, { onDelete: "set null" }), productName: text("product_name").notNull(),
  sku: text("sku").notNull(), quantity: integer("quantity").notNull(), unitPriceCents: integer("unit_price_cents").notNull(), createdAt: created(),
}, (t) => [index("order_items_order_idx").on(t.orderId)]);

export const banners = pgTable("banners", {
  id: text("id").primaryKey(), title: text("title").notNull(), description: text("description").notNull(),
  image: text("image").notNull(), href: text("href").notNull(), active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0), createdAt: created(), updatedAt: updated(),
});

export const settings = pgTable("settings", { key: text("key").primaryKey(), value: text("value").notNull(), updatedAt: updated() });

export const inventoryMovements = pgTable("inventory_movements", {
  id: text("id").primaryKey(), productId: text("product_id").notNull().references(() => products.id),
  orderId: text("order_id").references(() => orders.id, { onDelete: "set null" }), delta: integer("delta").notNull(),
  reason: text("reason").notNull(), createdAt: created(),
}, (t) => [index("inventory_product_idx").on(t.productId), index("inventory_order_idx").on(t.orderId)]);
