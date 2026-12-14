import { describe, it, expect } from 'vitest';
import { OrderCreateSchema } from '../../src/schema/store.zod';
import { createOrder } from '../../src/store/orders';
import type { D1Database, D1PreparedStatement } from '../../src/types/d1';

const customer = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '',
  addressLine1: '1 Analytical Way',
  addressLine2: '',
  city: 'London',
  region: '',
  postalCode: 'SW1A 1AA',
  country: 'United Kingdom'
};

describe('OrderCreateSchema', () => {
  it('accepts a valid order and fills optional defaults', () => {
    const parsed = OrderCreateSchema.safeParse({
      customer: { name: 'Ada', email: 'ada@example.com', addressLine1: '1 Way', city: 'London', postalCode: 'SW1', country: 'UK' },
      items: [{ slug: 'black-tee', variantId: 'v1', quantity: 2 }]
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.customer.phone).toBe('');
      expect(parsed.data.customer.region).toBe('');
      expect(parsed.data.notes).toBe('');
    }
  });

  it('rejects bad emails, empty carts and invalid quantities', () => {
    const base = { customer, items: [{ slug: 'black-tee', variantId: null, quantity: 1 }] };
    expect(OrderCreateSchema.safeParse(base).success).toBe(true);
    expect(
      OrderCreateSchema.safeParse({ ...base, customer: { ...customer, email: 'nope' } }).success
    ).toBe(false);
    expect(OrderCreateSchema.safeParse({ ...base, items: [] }).success).toBe(false);
    expect(
      OrderCreateSchema.safeParse({ ...base, items: [{ slug: 'black-tee', quantity: 0 }] }).success
    ).toBe(false);
    expect(
      OrderCreateSchema.safeParse({ ...base, items: [{ slug: 'black-tee', quantity: 100 }] })
        .success
    ).toBe(false);
    expect(
      OrderCreateSchema.safeParse({ ...base, customer: { ...customer, name: ' ' } }).success
    ).toBe(false);
  });
});

function makeDb(opts: { stock: number; priceCents: number; salePriceCents?: number | null }) {
  const variant = { id: 'v1', product_slug: 'black-tee', label: 'Medium', stock: opts.stock, position: 0 };
  const product = {
    slug: 'black-tee',
    name: 'Black Tee',
    price_cents: opts.priceCents,
    sale_price_cents: opts.salePriceCents ?? null,
    lead: '',
    details_json: '[]',
    story_json: '[]',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z'
  };
  const inserted: { sql: string; values: unknown[] }[] = [];
  const db = {
    prepare(sql: string): D1PreparedStatement {
      let values: unknown[] = [];
      const statement: D1PreparedStatement = {
        bind(...next: unknown[]) {
          values = next;
          return statement;
        },
        async run() {
          if (sql.startsWith('UPDATE product_variants SET stock = stock -')) {
            const [qty] = values as number[];
            if (variant.stock >= qty) {
              variant.stock -= qty;
              return { meta: { changes: 1 } };
            }
            return { meta: { changes: 0 } };
          }
          if (sql.startsWith('UPDATE product_variants SET stock = stock +')) {
            const [qty] = values as number[];
            variant.stock += qty;
            return { meta: { changes: 1 } };
          }
          if (sql.startsWith('INSERT ')) {
            inserted.push({ sql, values });
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 0 } };
        },
        async first<T = unknown>() {
          if (sql.startsWith('SELECT * FROM products WHERE slug = ?')) {
            return (values[0] === product.slug ? product : null) as T | null;
          }
          return null;
        },
        async all<T = unknown>() {
          if (sql.includes('FROM store_images')) return { results: [] as T[] };
          if (sql.includes('FROM product_variants')) {
            return { results: (values[0] === product.slug ? [variant] : []) as T[] };
          }
          return { results: [] as T[] };
        }
      };
      return statement;
    },
    async batch(statements: D1PreparedStatement[]) {
      const out = [];
      for (const statement of statements) out.push(await statement.run());
      return out;
    }
  };
  return { db: db as unknown as D1Database, variant, inserted };
}

const input = {
  customer,
  notes: '',
  items: [{ slug: 'black-tee', variantId: 'v1', quantity: 2 }]
};

describe('createOrder', () => {
  it('uses catalog sale prices, decrements stock and stores the order', async () => {
    const { db, variant, inserted } = makeDb({ stock: 5, priceCents: 2000, salePriceCents: 1500 });
    const result = await createOrder(db, input);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.order.subtotalCents).toBe(3000);
      expect(result.order.totalCents).toBe(3000);
      expect(result.order.items).toHaveLength(1);
      expect(result.order.items[0]).toMatchObject({
        productSlug: 'black-tee',
        variantLabel: 'Medium',
        unitPriceCents: 1500,
        quantity: 2,
        lineTotalCents: 3000
      });
      expect(result.order.orderNumber).toMatch(/^NA-\d{8}-[A-Z0-9]{6}$/);
    }
    expect(variant.stock).toBe(3);
    expect(inserted.some((entry) => entry.sql.startsWith('INSERT INTO orders'))).toBe(true);
    expect(inserted.some((entry) => entry.sql.startsWith('INSERT INTO order_items'))).toBe(true);
  });

  it('adds a verified shipping charge to the order total', async () => {
    const { db, inserted } = makeDb({ stock: 5, priceCents: 2000 });
    const result = await createOrder(db, input, {
      amountCents: 650,
      carrier: 'usps',
      serviceCode: 'USPS_GROUND_ADVANTAGE',
      serviceName: 'USPS Ground Advantage'
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.order.subtotalCents).toBe(4000);
      expect(result.order.shippingCents).toBe(650);
      expect(result.order.shippingCarrier).toBe('usps');
      expect(result.order.shippingService).toBe('USPS Ground Advantage');
      expect(result.order.totalCents).toBe(4650);
    }
    const orderInsert = inserted.find((entry) => entry.sql.startsWith('INSERT INTO orders'))!;
    expect(orderInsert.values).toContain(650);
    expect(orderInsert.values).toContain(4650);
  });

  it('rejects orders exceeding available stock without decrementing', async () => {
    const { db, variant } = makeDb({ stock: 1, priceCents: 2000 });
    const result = await createOrder(db, {
      ...input,
      items: [{ slug: 'black-tee', variantId: 'v1', quantity: 2 }]
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(409);
      expect(result.code).toBe('conflict');
      expect(result.message).toContain('Only 1 left');
    }
    expect(variant.stock).toBe(1);
  });

  it('requires a size for products with variants and rejects unknown products', async () => {
    const { db } = makeDb({ stock: 5, priceCents: 2000 });
    const noSize = await createOrder(db, {
      ...input,
      items: [{ slug: 'black-tee', variantId: null, quantity: 1 }]
    });
    expect(noSize.ok).toBe(false);
    if (!noSize.ok) expect(noSize.message).toContain('Choose a size');

    const missing = await createOrder(db, {
      ...input,
      items: [{ slug: 'missing-tee', variantId: null, quantity: 1 }]
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.status).toBe(409);
  });
});
