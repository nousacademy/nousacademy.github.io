import { describe, it, expect, vi, afterEach } from 'vitest';
import { sendPaidOrderNotification, orderNotifyEmail, orderNotifyFromEmail } from '../../src/store/orderNotifications';
import type { OrderJson } from '../../src/store/orders';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const order: OrderJson = {
  id: 'order-1',
  orderNumber: 'NA-20261215-ABC123',
  status: 'paid',
  createdAt: '2026-12-15T00:00:00.000Z',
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
  paidAt: '2026-12-15T01:00:00.000Z',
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

describe('orderNotifications', () => {
  it('sends a paid order email via Resend', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        return new Response(JSON.stringify({ id: 'email_123' }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      })
    );
    await sendPaidOrderNotification(
      {
        RESEND_API_KEY: 're_test_123',
        CONTACT_TO_EMAIL: 'inbox@example.com',
        CONTACT_FROM_EMAIL: 'Contact <contact@example.com>'
      },
      order
    );
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.resend.com/emails');
    const payload = JSON.parse(String(calls[0].init.body));
    expect(payload.from).toBe('Contact <contact@example.com>');
    expect(payload.to).toEqual(['inbox@example.com']);
    expect(payload.reply_to).toBe('ada@example.com');
    expect(payload.subject).toContain('NA-20261215-ABC123');
    expect(payload.text).toContain('$72.40');
    expect(payload.text).toContain('2 × Tee (Medium)');
  });

  it('skips without RESEND_API_KEY and honors ORDER_NOTIFY_EMAIL', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    await sendPaidOrderNotification({}, order);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(orderNotifyEmail({ ORDER_NOTIFY_EMAIL: 'orders@example.com' })).toBe('orders@example.com');
    expect(orderNotifyEmail({})).toBe('shuffling-skimpily30@bravealias.com');
    expect(orderNotifyFromEmail({})).toBe('Nous Academy <onboarding@resend.dev>');
  });
});
