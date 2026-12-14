import { segments } from '../utils/path';
import { json, routeNotFound, notFoundEntity } from '../utils/http';
import { apiError } from '../utils/errors';
import { listProducts, getProduct, getProductImage } from '../store/products';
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

/** Public read-only storefront API. */
export async function handleStore(
  request: Request,
  url: URL,
  env: WorkerEnv
): Promise<Response> {
  if (request.method !== 'GET') return routeNotFound(url.pathname);
  const seg = segments(url.pathname);
  if (seg[0] !== 'api' || seg[1] !== 'v1' || seg[2] !== 'store') {
    return routeNotFound(url.pathname);
  }

  const db = env.ANALYTICS_DB;
  if (!db) return serviceUnavailable();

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
