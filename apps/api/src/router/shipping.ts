import { ShippingRateRequestSchema } from '../schema/store.zod';
import { ShippingInputError } from '../shipping/config';
import { getShippingRates } from '../shipping/rates';
import { apiError } from '../utils/errors';
import { invalidParam, json } from '../utils/http';
import type { WorkerEnv } from '../utils/cors';

/** POST /api/v1/store/shipping/rates — live USPS / UPS / FedEx rate shop. */
export async function handleShippingRates(request: Request, env: WorkerEnv): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidParam('body', null, ['valid JSON']);
  }
  const parsed = ShippingRateRequestSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(issue?.path.join('.') || 'body', null, [issue?.message ?? 'invalid payload']);
  }
  try {
    const result = await getShippingRates(env, parsed.data);
    return json(result);
  } catch (err) {
    if (err instanceof ShippingInputError) {
      return json(apiError('invalid_param', err.message, { param: err.param }), 400);
    }
    throw err;
  }
}
