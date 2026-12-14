import { segments } from '../utils/path';
import { json, invalidParam, routeNotFound, notFoundEntity } from '../utils/http';
import { apiError } from '../utils/errors';
import { listProducts, getProduct, getProductImage } from '../store/products';
import { createOrder, type OrderShipping } from '../store/orders';
import { OrderCreateSchema } from '../schema/store.zod';
import { handleShippingRates } from './shipping';
import {
  calculatePackage,
  normalizeCountryCode,
  normalizePostalCode,
  ShippingInputError
} from '../shipping/config';
import { verifyShippingQuoteToken } from '../shipping/quote';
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
  if (request.method !== 'GET' && !isCreateOrder && !isShippingRates) {
    return routeNotFound(url.pathname);
  }

  if (isShippingRates) return handleShippingRates(request, env);

  const db = env.ANALYTICS_DB;
  if (!db) return serviceUnavailable();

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
    let shipping: OrderShipping | undefined;
    if (parsed.data.shippingQuote) {
      const quote = await verifyShippingQuoteToken(env, parsed.data.shippingQuote);
      if (!quote) {
        return json(
          apiError(
            'invalid_param',
            'Shipping quote is invalid or expired. Refresh shipping rates and try again.',
            { param: 'shippingQuote' }
          ),
          400
        );
      }
      let pkg;
      try {
        pkg = calculatePackage(env, parsed.data.items);
      } catch (err) {
        if (err instanceof ShippingInputError) {
          return json(apiError('invalid_param', err.message, { param: err.param }), 400);
        }
        throw err;
      }
      const destCountry = normalizeCountryCode(parsed.data.customer.country);
      const destPostal = normalizePostalCode(parsed.data.customer.postalCode);
      if (
        !destCountry ||
        destCountry !== quote.countryCode ||
        destPostal !== quote.postalCode ||
        Math.abs(pkg.weightOz - quote.weightOz) > 0.001 ||
        quote.currency !== 'USD'
      ) {
        return json(
          apiError(
            'invalid_param',
            'Shipping quote does not match this order. Refresh shipping rates and try again.',
            { param: 'shippingQuote' }
          ),
          400
        );
      }
      shipping = {
        amountCents: quote.amountCents,
        carrier: quote.carrier,
        serviceCode: quote.serviceCode,
        serviceName: quote.serviceName
      };
    }
    const result = await createOrder(db, parsed.data, shipping);
    if (!result.ok) return json(apiError(result.code, result.message), result.status);
    return json(result.order, 201);
  }

  if (seg[3] === 'products' && seg.length === 4) {
    return json({ products: await listProducts(db) });
  }

  if (seg[3] === 'products' && seg.length === 5) {
    const slug = decodeURIComponent(seg[4]);
    const product = await getProduct(db, slug);
    if (!product) return notFoundEntity(slug, 'store');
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
