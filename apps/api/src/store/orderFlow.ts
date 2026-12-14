import type { D1Database } from '../types/d1';
import type { WorkerEnv } from '../utils/cors';
import type { OrderCreateInput } from '../schema/store.zod';
import {
  calculatePackage,
  normalizeCountryCode,
  normalizePostalCode,
  ShippingInputError
} from '../shipping/config';
import { verifyShippingQuoteToken } from '../shipping/quote';
import { createOrder, type OrderJson, type OrderShipping } from './orders';

export type CreateValidatedOrderResult =
  | { ok: true; order: OrderJson }
  | {
      ok: false;
      status: number;
      code: 'invalid_param' | 'conflict';
      message: string;
      param?: string;
    };

/** Validate shipping quote + catalog/stock then reserve stock and create order. */
export async function createValidatedOrder(
  db: D1Database,
  env: WorkerEnv,
  input: OrderCreateInput
): Promise<CreateValidatedOrderResult> {
  let shipping: OrderShipping | undefined;
  if (input.shippingQuote) {
    const quote = await verifyShippingQuoteToken(env, input.shippingQuote);
    if (!quote) {
      return {
        ok: false,
        status: 400,
        code: 'invalid_param',
        message: 'Shipping quote is invalid or expired. Refresh shipping rates and try again.',
        param: 'shippingQuote'
      };
    }
    let pkg;
    try {
      pkg = calculatePackage(env, input.items);
    } catch (err) {
      if (err instanceof ShippingInputError) {
        return {
          ok: false,
          status: 400,
          code: 'invalid_param',
          message: err.message,
          param: err.param
        };
      }
      throw err;
    }
    const destCountry = normalizeCountryCode(input.customer.country);
    const destPostal = normalizePostalCode(input.customer.postalCode);
    if (
      !destCountry ||
      destCountry !== quote.countryCode ||
      destPostal !== quote.postalCode ||
      Math.abs(pkg.weightOz - quote.weightOz) > 0.001 ||
      quote.currency !== 'USD'
    ) {
      return {
        ok: false,
        status: 400,
        code: 'invalid_param',
        message: 'Shipping quote does not match this order. Refresh shipping rates and try again.',
        param: 'shippingQuote'
      };
    }
    shipping = {
      amountCents: quote.amountCents,
      carrier: quote.carrier,
      serviceCode: quote.serviceCode,
      serviceName: quote.serviceName
    };
  }
  const result = await createOrder(db, input, shipping);
  if (!result.ok) {
    return {
      ok: false,
      status: result.status,
      code: result.code,
      message: result.message
    };
  }
  return { ok: true, order: result.order };
}
