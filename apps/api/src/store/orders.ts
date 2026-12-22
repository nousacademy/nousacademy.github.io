import type { D1Database } from '../types/d1';
import { getProduct, type ProductJson } from './products';
import type { OrderCreateInput, OrderCustomerInput } from '../schema/store.zod';

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  region: string;
  postal_code: string;
  country: string;
  notes: string;
  subtotal_cents: number;
  shipping_cents: number;
  shipping_carrier: string;
  shipping_service_code: string;
  shipping_service: string;
  total_cents: number;
  status: string;
  created_at: string;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  paid_at: string | null;
  tracking_number?: string | null;
  fulfilled_at?: string | null;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  product_slug: string;
  variant_id: string | null;
  name: string;
  variant_label: string | null;
  unit_price_cents: number;
  quantity: number;
  line_total_cents: number;
};

export type OrderItemJson = {
  id: string;
  productSlug: string;
  variantId: string | null;
  variantLabel: string | null;
  name: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
};

export type OrderJson = {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  notes: string;
  customer: OrderCustomerInput;
  subtotalCents: number;
  shippingCents: number;
  shippingCarrier: string;
  shippingServiceCode: string;
  shippingService: string;
  totalCents: number;
  paidAt: string | null;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  trackingNumber?: string | null;
  fulfilledAt?: string | null;
  items: OrderItemJson[];
};

export type OrderShipping = {
  amountCents: number;
  carrier: string;
  serviceCode: string;
  serviceName: string;
};

function itemToJson(row: OrderItemRow): OrderItemJson {
  return {
    id: row.id,
    productSlug: row.product_slug,
    variantId: row.variant_id,
    variantLabel: row.variant_label,
    name: row.name,
    unitPriceCents: row.unit_price_cents,
    quantity: row.quantity,
    lineTotalCents: row.line_total_cents
  };
}

function orderToJson(row: OrderRow, items: OrderItemRow[]): OrderJson {
  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    createdAt: row.created_at,
    notes: row.notes,
    customer: {
      name: row.customer_name,
      email: row.email,
      phone: row.phone,
      addressLine1: row.address_line1,
      addressLine2: row.address_line2,
      city: row.city,
      region: row.region,
      postalCode: row.postal_code,
      country: row.country
    },
    subtotalCents: row.subtotal_cents,
    shippingCents: row.shipping_cents ?? 0,
    shippingCarrier: row.shipping_carrier ?? '',
    shippingServiceCode: row.shipping_service_code ?? '',
    shippingService: row.shipping_service ?? '',
    totalCents: row.total_cents,
    paidAt: row.paid_at ?? null,
    stripeSessionId: row.stripe_session_id ?? null,
    stripePaymentIntentId: row.stripe_payment_intent_id ?? null,
    trackingNumber: row.tracking_number ?? null,
    fulfilledAt: row.fulfilled_at ?? null,
    items: items.map(itemToJson)
  };
}

function makeOrderNumber(now: Date): string {
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
  return `NA-${date}-${suffix}`;
}

type RunResult = { meta?: { changes?: number } };

async function restoreStock(
  db: D1Database,
  entries: { variantId: string; slug: string; quantity: number }[]
): Promise<void> {
  for (const entry of entries) {
    await db
      .prepare(
        'UPDATE product_variants SET stock = stock + ? WHERE id = ? AND product_slug = ?'
      )
      .bind(entry.quantity, entry.variantId, entry.slug)
      .run();
  }
}

export type CreateOrderResult =
  | { ok: true; order: OrderJson }
  | { ok: false; status: number; code: 'invalid_param' | 'conflict'; message: string };

/**
 * Validate an order against the live catalog, reserve stock and persist the
 * order + line items. Prices are always taken from the catalog, never from
 * the client payload.
 */
export async function createOrder(
  db: D1Database,
  input: OrderCreateInput,
  shipping: OrderShipping = { amountCents: 0, carrier: '', serviceCode: '', serviceName: '' }
): Promise<CreateOrderResult> {
  // Merge duplicate cart lines for the same product/variant.
  const merged: { slug: string; variantId: string | null; quantity: number }[] = [];
  const byKey = new Map<string, { slug: string; variantId: string | null; quantity: number }>();
  for (const item of input.items) {
    const key = `${item.slug}::${item.variantId ?? ''}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.quantity += item.quantity;
      if (existing.quantity > 99) {
        return {
          ok: false,
          status: 400,
          code: 'invalid_param',
          message: 'Some items have a quantity above the maximum of 99.'
        };
      }
    } else {
      const entry = { slug: item.slug, variantId: item.variantId ?? null, quantity: item.quantity };
      byKey.set(key, entry);
      merged.push(entry);
    }
  }

  const products = new Map<string, ProductJson | null>();
  const lines: {
    slug: string;
    variantId: string | null;
    variantLabel: string | null;
    name: string;
    unitPriceCents: number;
    quantity: number;
    lineTotalCents: number;
  }[] = [];

  for (const item of merged) {
    if (!products.has(item.slug)) {
      products.set(item.slug, await getProduct(db, item.slug));
    }
    const product = products.get(item.slug);
    if (!product || product.status !== 'active') {
      return {
        ok: false,
        status: 409,
        code: 'conflict',
        message: `"${item.slug}" is no longer available.`
      };
    }

    const unitPriceCents = product.salePriceCents ?? product.priceCents;
    let variantLabel: string | null = null;

    if (product.variants.length > 0) {
      if (!item.variantId) {
        return {
          ok: false,
          status: 409,
          code: 'conflict',
          message: `Choose a size for "${product.name}".`
        };
      }
      const variant = product.variants.find((entry) => entry.id === item.variantId);
      if (!variant) {
        return {
          ok: false,
          status: 409,
          code: 'conflict',
          message: `That size for "${product.name}" is no longer available.`
        };
      }
      if (variant.stock <= 0) {
        return {
          ok: false,
          status: 409,
          code: 'conflict',
          message: `"${product.name}" (${variant.label}) is sold out.`
        };
      }
      if (variant.stock < item.quantity) {
        return {
          ok: false,
          status: 409,
          code: 'conflict',
          message: `Only ${variant.stock} left of "${product.name}" (${variant.label}).`
        };
      }
      variantLabel = variant.label;
    } else if (item.variantId) {
      return {
        ok: false,
        status: 409,
        code: 'conflict',
        message: `"${product.name}" no longer has selectable sizes.`
      };
    }

    lines.push({
      slug: product.slug,
      variantId: item.variantId,
      variantLabel,
      name: product.name,
      unitPriceCents,
      quantity: item.quantity,
      lineTotalCents: unitPriceCents * item.quantity
    });
  }

  const subtotalCents = lines.reduce((total, line) => total + line.lineTotalCents, 0);
  const shippingCents = Math.max(0, Math.round(shipping.amountCents));
  const totalCents = subtotalCents + shippingCents;
  const now = new Date();
  const createdAt = now.toISOString();
  const orderId = crypto.randomUUID();
  const orderNumber = makeOrderNumber(now);

  const decremented: { variantId: string; slug: string; quantity: number }[] = [];
  const variantStock = new Map(
    lines
      .filter((line) => line.variantId)
      .map((line) => {
        const product = products.get(line.slug);
        const variant = product?.variants.find((entry) => entry.id === line.variantId);
        return [line.variantId as string, variant?.stock ?? 0] as const;
      })
  );

  for (const line of lines) {
    if (!line.variantId) continue;
    const result = (await db
      .prepare(
        'UPDATE product_variants SET stock = stock - ? WHERE id = ? AND product_slug = ? AND stock >= ?'
      )
      .bind(line.quantity, line.variantId, line.slug, line.quantity)
      .run()) as RunResult | undefined;
    const changes = result?.meta?.changes;
    if (changes === 0) {
      await restoreStock(db, decremented);
      const left = variantStock.get(line.variantId) ?? 0;
      return {
        ok: false,
        status: 409,
        code: 'conflict',
        message:
          left <= 0
            ? `"${line.name}"${line.variantLabel ? ` (${line.variantLabel})` : ''} is sold out.`
            : `Only ${left} left of "${line.name}"${line.variantLabel ? ` (${line.variantLabel})` : ''}.`
      };
    }
    decremented.push({ variantId: line.variantId, slug: line.slug, quantity: line.quantity });
  }

  const customer = input.customer;
  const insertOrder = db
    .prepare(
      'INSERT INTO orders (id, order_number, customer_name, email, phone, address_line1, address_line2, city, region, postal_code, country, notes, subtotal_cents, shipping_cents, shipping_carrier, shipping_service_code, shipping_service, total_cents, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .bind(
      orderId,
      orderNumber,
      customer.name,
      customer.email,
      customer.phone,
      customer.addressLine1,
      customer.addressLine2,
      customer.city,
      customer.region,
      customer.postalCode,
      customer.country,
      input.notes,
      subtotalCents,
      shippingCents,
      shipping.carrier,
      shipping.serviceCode,
      shipping.serviceName,
      totalCents,
      'pending',
      createdAt
    );
  const insertItem = db.prepare(
    'INSERT INTO order_items (id, order_id, product_slug, variant_id, name, variant_label, unit_price_cents, quantity, line_total_cents) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const itemIds = lines.map(() => crypto.randomUUID());
  const itemStatements = lines.map((line, index) =>
    insertItem.bind(
      itemIds[index],
      orderId,
      line.slug,
      line.variantId,
      line.name,
      line.variantLabel,
      line.unitPriceCents,
      line.quantity,
      line.lineTotalCents
    )
  );

  try {
    await db.batch([insertOrder, ...itemStatements]);
  } catch (err) {
    await restoreStock(db, decremented);
    throw err;
  }

  return {
    ok: true,
    order: {
      id: orderId,
      orderNumber,
      status: 'pending',
      createdAt,
      notes: input.notes,
      customer,
      subtotalCents,
      shippingCents,
      shippingCarrier: shipping.carrier,
      shippingServiceCode: shipping.serviceCode,
      shippingService: shipping.serviceName,
      totalCents,
      paidAt: null,
      items: lines.map((line, index) => ({
        id: itemIds[index],
        productSlug: line.slug,
        variantId: line.variantId,
        variantLabel: line.variantLabel,
        name: line.name,
        unitPriceCents: line.unitPriceCents,
        quantity: line.quantity,
        lineTotalCents: line.lineTotalCents
      }))
    }
  };
}

async function itemsForOrder(db: D1Database, orderId: string): Promise<OrderItemRow[]> {
  return (
    (
      await db
        .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid ASC')
        .bind(orderId)
        .all<OrderItemRow>()
    ).results ?? []
  );
}

export async function getOrderById(db: D1Database, id: string): Promise<OrderJson | null> {
  const row = await db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .bind(id)
    .first<OrderRow>();
  if (!row) return null;
  return orderToJson(row, await itemsForOrder(db, id));
}

export async function getOrderByStripeSessionId(
  db: D1Database,
  sessionId: string
): Promise<OrderJson | null> {
  const row = await db
    .prepare('SELECT * FROM orders WHERE stripe_session_id = ?')
    .bind(sessionId)
    .first<OrderRow>();
  if (!row) return null;
  return orderToJson(row, await itemsForOrder(db, row.id));
}

export async function attachStripeSession(
  db: D1Database,
  orderId: string,
  sessionId: string
): Promise<void> {
  await db
    .prepare('UPDATE orders SET stripe_session_id = ? WHERE id = ?')
    .bind(sessionId, orderId)
    .run();
}

export async function markOrderPaid(
  db: D1Database,
  orderId: string,
  opts: { sessionId?: string; paymentIntentId?: string } = {}
): Promise<{ order: OrderJson | null; newlyPaid: boolean }> {
  const paidAt = new Date().toISOString();
  const result = (await db
    .prepare(
      'UPDATE orders SET status = ?, paid_at = COALESCE(paid_at, ?), stripe_session_id = COALESCE(stripe_session_id, ?), stripe_payment_intent_id = COALESCE(stripe_payment_intent_id, ?) WHERE id = ? AND status != ?'
    )
    .bind(
      'paid',
      paidAt,
      opts.sessionId ?? null,
      opts.paymentIntentId ?? null,
      orderId,
      'paid'
    )
    .run()) as RunResult | undefined;
  const order = await getOrderById(db, orderId);
  return { order, newlyPaid: (result?.meta?.changes ?? 0) > 0 };
}

export type FulfillOrderResult =
  | { ok: true; order: OrderJson }
  | { ok: false; status: number; message: string };

export async function fulfillOrder(
  db: D1Database,
  orderId: string,
  trackingNumber: string
): Promise<FulfillOrderResult> {
  const row = await db
    .prepare('SELECT id, status FROM orders WHERE id = ?')
    .bind(orderId)
    .first<{ id: string; status: string }>();
  if (!row) return { ok: false, status: 404, message: 'Order not found' };
  if (row.status !== 'paid' && row.status !== 'fulfilled') {
    return {
      ok: false,
      status: 409,
      message: `Only paid orders can be marked fulfilled (current status: ${row.status}).`
    };
  }
  const now = new Date().toISOString();
  await db
    .prepare(
      'UPDATE orders SET status = ?, tracking_number = ?, fulfilled_at = COALESCE(fulfilled_at, ?) WHERE id = ?'
    )
    .bind('fulfilled', trackingNumber.trim() || null, now, orderId)
    .run();
  const order = await getOrderById(db, orderId);
  if (!order) return { ok: false, status: 404, message: 'Order not found' };
  return { ok: true, order };
}

/**
 * Cancel an unpaid order (e.g. Stripe session failed to start or expired),
 * restoring reserved variant stock. Only pending orders can be cancelled.
 */
export async function cancelPendingOrder(db: D1Database, orderId: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT id, status FROM orders WHERE id = ?')
    .bind(orderId)
    .first<{ id: string; status: string }>();
  if (!row || row.status !== 'pending') return false;
  const items = await itemsForOrder(db, orderId);
  const toRestore = items
    .filter((item) => item.variant_id)
    .map((item) => ({
      variantId: item.variant_id as string,
      slug: item.product_slug,
      quantity: item.quantity
    }));
  if (toRestore.length) await restoreStock(db, toRestore);
  await db.batch([
    db.prepare('DELETE FROM order_items WHERE order_id = ?').bind(orderId),
    db.prepare('DELETE FROM orders WHERE id = ?').bind(orderId)
  ]);
  return true;
}

/** Admin: list recent orders with their line items, newest first. */
export async function listOrders(db: D1Database, limit = 100): Promise<OrderJson[]> {
  const rows =
    (
      await db
        .prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT ?')
        .bind(limit)
        .all<OrderRow>()
    ).results ?? [];
  if (!rows.length) return [];
  const placeholders = rows.map(() => '?').join(', ');
  const items =
    (
      await db
        .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders})`)
        .bind(...rows.map((row) => row.id))
        .all<OrderItemRow>()
    ).results ?? [];
  const itemsByOrder = new Map<string, OrderItemRow[]>();
  for (const item of items) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrder.set(item.order_id, list);
  }
  return rows.map((row) => orderToJson(row, itemsByOrder.get(row.id) ?? []));
}
