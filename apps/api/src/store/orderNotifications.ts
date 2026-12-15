import type { WorkerEnv } from '../utils/cors';
import type { OrderJson } from './orders';

const RESEND_API = 'https://api.resend.com/emails';
const DEFAULT_TO_EMAIL = 'shuffling-skimpily30@bravealias.com';
const DEFAULT_FROM_EMAIL = 'Nous Academy <onboarding@resend.dev>';

function resendApiKey(env: WorkerEnv): string {
  return env.RESEND_API_KEY?.trim() ?? '';
}

export function orderNotifyEmail(env: WorkerEnv): string {
  return (
    env.ORDER_NOTIFY_EMAIL?.trim() || env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL
  );
}

export function orderNotifyFromEmail(env: WorkerEnv): string {
  return env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function orderEmailBodies(order: OrderJson): { subject: string; text: string; html: string } {
  const subject = `New paid order ${order.orderNumber} — ${formatPrice(order.totalCents)}`;
  const itemLines = order.items.map(
    (item) =>
      `- ${item.quantity} × ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''}: ${formatPrice(item.lineTotalCents)}`
  );
  const shippingLabel = order.shippingService || order.shippingCarrier || 'Shipping';
  const address = [
    order.customer.addressLine1,
    order.customer.addressLine2,
    `${order.customer.city}${order.customer.region ? `, ${order.customer.region}` : ''} ${order.customer.postalCode}`,
    order.customer.country
  ].filter(Boolean);

  const text = [
    `New paid order ${order.orderNumber}`,
    '',
    `Customer: ${order.customer.name} <${order.customer.email}>`,
    order.customer.phone ? `Phone: ${order.customer.phone}` : '',
    `Ship to: ${address.join(', ')}`,
    '',
    'Items:',
    ...itemLines,
    '',
    `Subtotal: ${formatPrice(order.subtotalCents)}`,
    `Shipping (${shippingLabel}): ${formatPrice(order.shippingCents)}`,
    `Total: ${formatPrice(order.totalCents)}`,
    order.notes ? `\nNotes: ${order.notes}` : '',
    order.paidAt ? `\nPaid at: ${order.paidAt}` : ''
  ]
    .filter((line) => line !== '')
    .join('\n');

  const htmlItems = order.items
    .map(
      (item) =>
        `<li>${item.quantity} × ${escapeHtml(item.name)}${item.variantLabel ? ` (${escapeHtml(item.variantLabel)})` : ''} — ${formatPrice(item.lineTotalCents)}</li>`
    )
    .join('');
  const html = `
    <h2>New paid order ${escapeHtml(order.orderNumber)}</h2>
    <p><strong>Customer:</strong> ${escapeHtml(order.customer.name)} &lt;${escapeHtml(order.customer.email)}&gt;${order.customer.phone ? `<br /><strong>Phone:</strong> ${escapeHtml(order.customer.phone)}` : ''}</p>
    <p><strong>Ship to:</strong><br />${address.map(escapeHtml).join('<br />')}</p>
    <p><strong>Items:</strong></p>
    <ul>${htmlItems}</ul>
    <p>
      Subtotal: ${formatPrice(order.subtotalCents)}<br />
      Shipping (${escapeHtml(shippingLabel)}): ${formatPrice(order.shippingCents)}<br />
      <strong>Total: ${formatPrice(order.totalCents)}</strong>
    </p>
    ${order.notes ? `<p><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ''}
    ${order.paidAt ? `<p><strong>Paid at:</strong> ${escapeHtml(order.paidAt)}</p>` : ''}
  `.trim();

  return { subject, text, html };
}

/**
 * Email the shop owner when an order becomes paid. Best-effort: failures are
 * logged and never fail the checkout/webhook response.
 */
export async function sendPaidOrderNotification(env: WorkerEnv, order: OrderJson): Promise<void> {
  const apiKey = resendApiKey(env);
  if (!apiKey) {
    console.log('order notification: RESEND_API_KEY not configured; skipped');
    return;
  }
  const { subject, text, html } = orderEmailBodies(order);
  try {
    const res = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: orderNotifyFromEmail(env),
        to: [orderNotifyEmail(env)],
        reply_to: order.customer.email,
        subject,
        text,
        html
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { message?: string } | null;
      console.log('order notification: Resend error', res.status, data?.message ?? '');
    }
  } catch (err) {
    console.log(
      'order notification: Resend request failed',
      err instanceof Error ? err.name : 'error'
    );
  }
}
