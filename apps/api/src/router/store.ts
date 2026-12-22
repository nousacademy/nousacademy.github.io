import { segments } from '../utils/path';
import { json, invalidParam, routeNotFound, notFoundEntity } from '../utils/http';
import { apiError } from '../utils/errors';
import { listProducts, getProduct, getProductImage } from '../store/products';
import { createValidatedOrder } from '../store/orderFlow';
import { OrderCreateSchema } from '../schema/store.zod';
import { handleShippingRates } from './shipping';
import { handleCheckoutComplete, handleCheckoutSession, handleStripeWebhook } from './payments';
import type { WorkerEnv } from '../utils/cors';

function serviceUnavailable(): Response {
  return json(apiError('service_unavailable', 'Store storage is not configured'), 503);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const raw = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Public storefront API: catalog reads + order placement. */
export async function handleStore(
  request: Request,
  url: URL,
  env: WorkerEnv
): Promise<Response> {
  const seg = segments(url.pathname);
  if (seg[0] !== 'api' || seg[1] !== 'v1' || seg[2] !== 'store') {
    return routeNotFound(url.pathname);
  }

  const isShippingRates =
    request.method === 'POST' && seg[3] === 'shipping' && seg[4] === 'rates' && seg.length === 5;
  const isCreateOrder =
    request.method === 'POST' && seg[3] === 'orders' && seg.length === 4;
  const isCheckoutSession =
    request.method === 'POST' && seg[3] === 'checkout' && seg[4] === 'session' && seg.length === 5;
  const isCheckoutComplete =
    request.method === 'POST' && seg[3] === 'checkout' && seg[4] === 'complete' && seg.length === 5;
  const isStripeWebhook =
    request.method === 'POST' && seg[3] === 'stripe' && seg[4] === 'webhook' && seg.length === 5;
  if (
    request.method !== 'GET' &&
    !isCreateOrder &&
    !isShippingRates &&
    !isCheckoutSession &&
    !isCheckoutComplete &&
    !isStripeWebhook
  ) {
    return routeNotFound(url.pathname);
  }

  if (isShippingRates) return handleShippingRates(request, env);

  const db = env.ANALYTICS_DB;
  if (!db) return serviceUnavailable();

  if (isStripeWebhook) return handleStripeWebhook(request, env, db);
  if (isCheckoutSession) return handleCheckoutSession(request, env, db);
  if (isCheckoutComplete) return handleCheckoutComplete(request, env, db);

  if (isCreateOrder) {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return invalidParam('body', null, ['valid JSON']);
    }
    const parsed = OrderCreateSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return invalidParam(issue?.path.join('.') || 'body', issue?.message ?? 'invalid payload');
    }
    const result = await createValidatedOrder(db, env, parsed.data);
    if (!result.ok) {
      return json(
        apiError(result.code, result.message, result.param ? { param: result.param } : {}),
        result.status
      );
    }
    return json(result.order, 201);
  }

  if (seg[3] === 'products' && seg.length === 4) {
    return json({ products: await listProducts(db) });
  }

  if (seg[3] === 'products' && seg.length === 5) {
    const slug = decodeURIComponent(seg[4]);
    const product = await getProduct(db, slug);
    if (!product || product.status !== 'active') return notFoundEntity(slug, 'store');
    return json(product);
  }

  if (seg[3] === 'images' && seg.length === 5) {
    const id = decodeURIComponent(seg[4]);
    const image = await getProductImage(db, id);
    if (!image || !image.data_base64 || !image.content_type) {
      return notFoundEntity(id, 'image');
    }
    return new Response(base64ToBytes(image.data_base64), {
      status: 200,
      headers: {
        'content-type': image.content_type,
        'cache-control': 'public, max-age=31536000, immutable'
      }
    });
  }

  return routeNotFound(url.pathname);
}
