import { describe, it, expect, vi, afterEach } from 'vitest';
import { createHmac } from 'node:crypto';
import {
  createStripeCheckoutSession,
  retrieveStripeCheckoutSession,
  StripeApiError,
  StripeNotConfiguredError,
  verifyStripeWebhookSignature
} from '../../src/store/stripe';
import { handleCheckoutComplete, handleStripeWebhook } from '../../src/router/payments';
import type { OrderJson } from '../../src/store/orders';
import type { D1Database } from '../../src/types/d1';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const env = {
  STRIPE_PROD_SECRET_KEY: 'sk_test_123',
  STRIPE_PROD_PUBLISHABLE_KEY: 'pk_test_123'
};
const devEnv = {
  ENVIRONMENT: 'dev',
  STRIPE_TEST_SECRET_KEY: 'sk_test_123',
  STRIPE_TEST_PUBLISHABLE_KEY: 'pk_test_123'
};

const order: OrderJson = {
  id: 'order-1',
  orderNumber: 'NA-20261214-ABC123',
  status: 'pending',
  createdAt: '2026-12-14T00:00:00.000Z',
  notes: 'Leave at door',
  customer: {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '',
    addressLine1: '456 Congress Ave',
    addressLine2: '',
    city: 'Austin',
    region: 'TX',
    postalCode: '78701',
    country: 'United States'
  },
  subtotalCents: 6000,
  shippingCents: 1240,
  shippingCarrier: 'ups',
  shippingServiceCode: '03',
  shippingService: 'UPS Ground',
  totalCents: 7240,
  paidAt: null,
  items: [
    {
      id: 'item-1',
      productSlug: 'tee',
      variantId: 'v1',
      variantLabel: 'Medium',
      name: 'Tee',
      unitPriceCents: 3000,
      quantity: 2,
      lineTotalCents: 6000
    }
  ]
};

describe('Stripe checkout sessions', () => {
  it('creates an embedded Checkout Session with line items and shipping', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        return new Response(
          JSON.stringify({
            id: 'cs_test_123',
            client_secret: 'cs_test_123_secret_abc',
            amount_total: 7240
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      })
    );
    const session = await createStripeCheckoutSession(env, order);
    expect(session).toEqual({ id: 'cs_test_123', clientSecret: 'cs_test_123_secret_abc' });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.stripe.com/v1/checkout/sessions');
    expect(calls[0].init.method).toBe('POST');
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer sk_test_123');
    expect(headers['Stripe-Version']).toBeTruthy();

    const params = new URLSearchParams(String(calls[0].init.body));
    expect(params.get('mode')).toBe('payment');
    expect(params.get('ui_mode')).toBe('embedded_page');
    expect(params.get('redirect_on_completion')).toBe('if_required');
    expect(params.get('return_url')).toBe(
      'https://nousacademy.github.io/store/order-confirmation?session_id={CHECKOUT_SESSION_ID}'
    );
    expect(params.get('customer_email')).toBe('ada@example.com');
    expect(params.get('client_reference_id')).toBe('NA-20261214-ABC123');
    expect(params.get('metadata[orderId]')).toBe('order-1');
    expect(params.get('metadata[orderNumber]')).toBe('NA-20261214-ABC123');
    expect(params.getAll('allowed_payment_method_types[0]')).toEqual(['card']);
    expect(params.get('line_items[0][price_data][currency]')).toBe('usd');
    expect(params.get('line_items[0][price_data][product_data][name]')).toBe('Tee (Medium)');
    expect(params.get('line_items[0][price_data][unit_amount]')).toBe('3000');
    expect(params.get('line_items[0][quantity]')).toBe('2');
    expect(params.get('line_items[1][price_data][product_data][name]')).toBe(
      'Shipping — UPS Ground'
    );
    expect(params.get('line_items[1][price_data][unit_amount]')).toBe('1240');
    expect(params.get('line_items[1][quantity]')).toBe('1');
  });

  it('uses the dev/local return URL in dev and honors WEB_BASE_URL', async () => {
    let body = '';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_input: RequestInfo | URL, init: RequestInit = {}) => {
        body = String(init.body);
        return new Response(
          JSON.stringify({
            id: 'cs_test_dev',
            client_secret: 'cs_test_dev_secret_abc',
            amount_total: 7240
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      })
    );
    await createStripeCheckoutSession(devEnv, order);
    expect(new URLSearchParams(body).get('return_url')).toBe(
      'http://localhost:5173/store/order-confirmation?session_id={CHECKOUT_SESSION_ID}'
    );
    await createStripeCheckoutSession(
      { ...devEnv, WEB_BASE_URL: 'https://shop.example.com/' },
      order
    );
    expect(new URLSearchParams(body).get('return_url')).toBe(
      'https://shop.example.com/store/order-confirmation?session_id={CHECKOUT_SESSION_ID}'
    );
    await expect(createStripeCheckoutSession({ ...env, ENVIRONMENT: 'dev' }, order)).rejects.toBeInstanceOf(
      StripeNotConfiguredError
    );
  });

  it('rejects missing config, API errors and mismatched totals', async () => {
    await expect(
      createStripeCheckoutSession({ STRIPE_PROD_SECRET_KEY: 'sk' }, order)
    ).rejects.toBeInstanceOf(StripeNotConfiguredError);
    await expect(createStripeCheckoutSession({}, order)).rejects.toBeInstanceOf(
      StripeNotConfiguredError
    );

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({ error: { message: 'Invalid API Key provided' } }),
          { status: 401, headers: { 'content-type': 'application/json' } }
        )
      )
    );
    await expect(createStripeCheckoutSession(env, order)).rejects.toMatchObject({
      name: 'StripeApiError',
      status: 401,
      message: 'Invalid API Key provided'
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: 'cs_test_123',
            client_secret: 'cs_test_123_secret_abc',
            amount_total: 9999
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      )
    );
    await expect(createStripeCheckoutSession(env, order)).rejects.toBeInstanceOf(StripeApiError);
  });

  it('retrieves a Checkout Session', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        return new Response(JSON.stringify({ id: 'cs_test_123', status: 'complete' }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      })
    );
    const session = await retrieveStripeCheckoutSession(env, 'cs_test_123');
    expect(session.status).toBe('complete');
    expect(calls[0].url).toBe('https://api.stripe.com/v1/checkout/sessions/cs_test_123');
    expect(calls[0].init.method).toBe('GET');
  });
});

describe('Stripe webhook signatures', () => {
  function sign(secret: string, payload: string, timestamp: number): string {
    const sig = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
    return `t=${timestamp},v1=${sig}`;
  }

  it('accepts valid signatures and rejects tampered/expired ones', async () => {
    const payload = JSON.stringify({ type: 'checkout.session.completed' });
    const now = Math.floor(Date.now() / 1000);
    const header = sign('whsec_test', payload, now);
    expect(await verifyStripeWebhookSignature('whsec_test', header, payload)).toBe(true);
    expect(await verifyStripeWebhookSignature('other', header, payload)).toBe(false);
    expect(
      await verifyStripeWebhookSignature('whsec_test', header, `${payload.slice(0, -1)} }`)
    ).toBe(false);
    const expired = sign('whsec_test', payload, now - 1000);
    expect(await verifyStripeWebhookSignature('whsec_test', expired, payload)).toBe(false);
    expect(await verifyStripeWebhookSignature('whsec_test', 'nope', payload)).toBe(false);
  });
});

function makeOrderDb(overrides: Partial<Record<string, unknown>> = {}) {
  const row: Record<string, any> = {
    id: 'order-1',
    order_number: 'NA-20261214-ABC123',
    customer_name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '',
    address_line1: '456 Congress Ave',
    address_line2: '',
    city: 'Austin',
    region: 'TX',
    postal_code: '78701',
    country: 'United States',
    notes: '',
    subtotal_cents: 6000,
    shipping_cents: 1240,
    shipping_carrier: 'ups',
    shipping_service_code: '03',
    shipping_service: 'UPS Ground',
    total_cents: 7240,
    status: 'pending',
    created_at: '2026-12-14T00:00:00.000Z',
    stripe_session_id: 'cs_test_paid',
    stripe_payment_intent_id: null,
    paid_at: null,
    ...overrides
  };
  const item = {
    id: 'item-1',
    order_id: 'order-1',
    product_slug: 'tee',
    variant_id: 'v1',
    name: 'Tee',
    variant_label: 'Medium',
    unit_price_cents: 3000,
    quantity: 2,
    line_total_cents: 6000
  };
  const db = {
    prepare(sql: string) {
      let values: unknown[] = [];
      const statement = {
        bind(...next: unknown[]) {
          values = next;
          return statement;
        },
        async run() {
          if (sql.startsWith('UPDATE orders SET status = ?')) {
            row.status = 'paid';
            row.paid_at = values[1];
            row.stripe_payment_intent_id = values[3];
          }
          return { meta: { changes: 1 } };
        },
        async first<T = unknown>() {
          if (sql.startsWith('SELECT * FROM orders WHERE id = ?')) {
            return (values[0] === row.id ? row : null) as T | null;
          }
          if (sql.startsWith('SELECT * FROM orders WHERE stripe_session_id = ?')) {
            return (values[0] === row.stripe_session_id ? row : null) as T | null;
          }
          return null;
        },
        async all<T = unknown>() {
          if (sql.includes('FROM order_items WHERE order_id')) {
            return { results: [item] as T[] };
          }
          return { results: [] as T[] };
        }
      };
      return statement;
    },
    async batch() {
      return [];
    }
  };
  return { db: db as unknown as D1Database, row };
}

describe('payment handlers', () => {
  it('completes a paid order from Stripe session status', async () => {
    const { db, row } = makeOrderDb();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: 'cs_test_paid',
            status: 'complete',
            payment_status: 'paid',
            metadata: { orderId: 'order-1', orderNumber: 'NA-20261214-ABC123' },
            payment_intent: 'pi_test_123'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      )
    );
    const res = await handleCheckoutComplete(
      new Request('http://x/api/v1/store/checkout/complete', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: 'cs_test_paid' })
      }),
      env as never,
      db
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { order: OrderJson };
    expect(data.order.status).toBe('paid');
    expect(data.order.paidAt).toBeTruthy();
    expect(row.status).toBe('paid');
    expect(row.stripe_payment_intent_id).toBe('pi_test_123');
  });

  it('returns 409 when the session is not paid yet', async () => {
    const { db } = makeOrderDb();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: 'cs_test_paid',
            status: 'open',
            payment_status: 'unpaid',
            metadata: { orderId: 'order-1' }
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      )
    );
    const res = await handleCheckoutComplete(
      new Request('http://x/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: 'cs_test_paid' })
      }),
      env as never,
      db
    );
    expect(res.status).toBe(409);
  });

  it('marks orders paid from signed checkout.session.completed webhooks', async () => {
    const { db, row } = makeOrderDb();
    const payload = JSON.stringify({
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_paid',
          payment_status: 'paid',
          metadata: { orderId: 'order-1' },
          payment_intent: 'pi_wh_123'
        }
      }
    });
    const now = Math.floor(Date.now() / 1000);
    const sig = createHmac('sha256', 'whsec_test')
      .update(`${now}.${payload}`)
      .digest('hex');
    const webhookEnv = { ...env, STRIPE_PROD_WEBHOOK_SECRET: 'whsec_test' };
    const res = await handleStripeWebhook(
      new Request('http://x/api/v1/store/stripe/webhook', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'stripe-signature': `t=${now},v1=${sig}` },
        body: payload
      }),
      webhookEnv as never,
      db
    );
    expect(res.status).toBe(200);
    expect(row.status).toBe('paid');
    expect(row.stripe_payment_intent_id).toBe('pi_wh_123');

    const bad = await handleStripeWebhook(
      new Request('http://x/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'stripe-signature': `t=${now},v1=bad` },
        body: payload
      }),
      webhookEnv as never,
      db
    );
    expect(bad.status).toBe(400);
  });
});
