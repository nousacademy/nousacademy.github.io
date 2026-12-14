import type { D1Database } from '../types/d1';
import type { WorkerEnv } from '../utils/cors';
import { apiError } from '../utils/errors';
import { invalidParam, json, notFoundEntity } from '../utils/http';
import { CheckoutCompleteSchema, OrderCreateSchema } from '../schema/store.zod';
import { createValidatedOrder } from '../store/orderFlow';
import {
  attachStripeSession,
  cancelPendingOrder,
  getOrderById,
  getOrderByStripeSessionId,
  markOrderPaid,
  type OrderJson
} from '../store/orders';
import {
  createStripeCheckoutSession,
  retrieveStripeCheckoutSession,
  StripeApiError,
  StripeNotConfiguredError,
  stripeConfigured,
  verifyStripeWebhookSignature
} from '../store/stripe';

function stripeUnavailable(): Response {
  return json(
    apiError(
      'service_unavailable',
      'Payment is not configured (set STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY).'
    ),
    503
  );
}

async function parseJsonBody(request: Request): Promise<unknown | Response> {
  try {
    return await request.json();
  } catch {
    return invalidParam('body', null, ['valid JSON']);
  }
}

function paymentErrorMessage(err: unknown): string {
  if (err instanceof StripeApiError || err instanceof StripeNotConfiguredError) return err.message;
  if (err instanceof Error) return err.message;
  return 'Payment provider error';
}

async function findOrderForStripeSession(
  db: D1Database,
  session: any,
  fallbackSessionId?: string
): Promise<OrderJson | null> {
  const metadataOrderId =
    typeof session?.metadata?.orderId === 'string' ? session.metadata.orderId : '';
  if (metadataOrderId) {
    const byId = await getOrderById(db, metadataOrderId);
    if (byId) return byId;
  }
  const sessionId =
    typeof session?.id === 'string' && session.id ? session.id : fallbackSessionId ?? '';
  if (sessionId) return getOrderByStripeSessionId(db, sessionId);
  return null;
}

function paymentIntentIdOf(session: any): string | undefined {
  if (typeof session?.payment_intent === 'string') return session.payment_intent;
  if (session?.payment_intent && typeof session.payment_intent.id === 'string') {
    return session.payment_intent.id;
  }
  return undefined;
}

/**
 * POST /api/v1/store/checkout/session
 * Creates a pending order (reserving stock) and an embedded Stripe Checkout Session.
 */
export async function handleCheckoutSession(
  request: Request,
  env: WorkerEnv,
  db: D1Database
): Promise<Response> {
  if (!stripeConfigured(env)) return stripeUnavailable();

  const body = await parseJsonBody(request);
  if (body instanceof Response) return body;
  const parsed = OrderCreateSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(issue?.path.join('.') || 'body', null, [issue?.message ?? 'invalid payload']);
  }

  const prepared = await createValidatedOrder(db, env, parsed.data);
  if (!prepared.ok) {
    return json(
      apiError(prepared.code, prepared.message, prepared.param ? { param: prepared.param } : {}),
      prepared.status
    );
  }

  try {
    const session = await createStripeCheckoutSession(env, prepared.order);
    await attachStripeSession(db, prepared.order.id, session.id);
    return json(
      {
        clientSecret: session.clientSecret,
        sessionId: session.id,
        publishableKey: env.STRIPE_PUBLISHABLE_KEY,
        orderId: prepared.order.id,
        orderNumber: prepared.order.orderNumber
      },
      201
    );
  } catch (err) {
    try {
      await cancelPendingOrder(db, prepared.order.id);
    } catch {
      // ignore rollback errors; the pending order remains for manual cleanup
    }
    const status = err instanceof StripeNotConfiguredError ? 503 : 502;
    return json(apiError('service_unavailable', paymentErrorMessage(err)), status);
  }
}

/**
 * POST /api/v1/store/checkout/complete
 * Verifies a completed Checkout Session directly with Stripe, marks the order paid
 * and returns the order for the confirmation view.
 */
export async function handleCheckoutComplete(
  request: Request,
  env: WorkerEnv,
  db: D1Database
): Promise<Response> {
  if (!env.STRIPE_SECRET_KEY?.trim()) {
    return json(apiError('service_unavailable', 'Payment is not configured (set STRIPE_SECRET_KEY).'), 503);
  }
  const body = await parseJsonBody(request);
  if (body instanceof Response) return body;
  const parsed = CheckoutCompleteSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(issue?.path.join('.') || 'body', null, [issue?.message ?? 'invalid payload']);
  }

  let session: any;
  try {
    session = await retrieveStripeCheckoutSession(env, parsed.data.sessionId);
  } catch (err) {
    const status = err instanceof StripeNotConfiguredError ? 503 : 502;
    return json(apiError('service_unavailable', paymentErrorMessage(err)), status);
  }

  if (session?.status !== 'complete' || session?.payment_status !== 'paid') {
    return json(
      apiError('conflict', 'Payment is not complete yet.', {
        details: { status: session?.status ?? null, paymentStatus: session?.payment_status ?? null }
      }),
      409
    );
  }

  const order = await findOrderForStripeSession(db, session, parsed.data.sessionId);
  if (!order) return notFoundEntity(parsed.data.sessionId, 'order');

  const updated = await markOrderPaid(db, order.id, {
    sessionId: typeof session.id === 'string' ? session.id : parsed.data.sessionId,
    paymentIntentId: paymentIntentIdOf(session)
  });
  if (!updated) return notFoundEntity(order.id, 'order');
  return json({ order: updated });
}

/**
 * POST /api/v1/store/stripe/webhook
 * Verifies Stripe-Signature and marks orders paid (or restores stock if a session expires).
 */
export async function handleStripeWebhook(
  request: Request,
  env: WorkerEnv,
  db: D1Database
): Promise<Response> {
  const secret = env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return json(apiError('service_unavailable', 'Stripe webhook is not configured'), 503);
  }
  const raw = await request.text();
  const signature = request.headers.get('stripe-signature') ?? '';
  const valid = await verifyStripeWebhookSignature(secret, signature, raw);
  if (!valid) {
    return json(apiError('invalid_param', 'Invalid Stripe signature', { param: 'stripe-signature' }), 400);
  }
  let event: any;
  try {
    event = JSON.parse(raw);
  } catch {
    return invalidParam('body', null, ['valid JSON']);
  }

  const type = typeof event?.type === 'string' ? event.type : '';
  const session = event?.data?.object;

  if (
    (type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') &&
    session?.payment_status === 'paid'
  ) {
    const order = await findOrderForStripeSession(db, session);
    if (order) {
      await markOrderPaid(db, order.id, {
        sessionId: typeof session.id === 'string' ? session.id : undefined,
        paymentIntentId: paymentIntentIdOf(session)
      });
    }
  } else if (type === 'checkout.session.expired') {
    const order = await findOrderForStripeSession(db, session);
    if (order) await cancelPendingOrder(db, order.id);
  }

  return json({ received: true });
}
