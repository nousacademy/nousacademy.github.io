import type { WorkerEnv } from '../utils/cors';
import {
  calculatePackage,
  getOrigin,
  normalizeDestination,
  type PackageSpec,
  type ShippingAddress
} from './config';
import { quoteUsps } from './carriers/usps';
import { quoteUps } from './carriers/ups';
import { quoteFedex } from './carriers/fedex';
import { createShippingQuoteToken } from './quote';
import type { CarrierContext, CarrierId, RateOption } from './types';

export type ShippingRateJson = RateOption & {
  id: string;
  quoteToken: string | null;
};

export type CarrierUnavailableJson = {
  carrier: CarrierId;
  carrierName: string;
  message: string;
};

export type ShippingRatesResult = {
  rates: ShippingRateJson[];
  unavailable: CarrierUnavailableJson[];
  package: {
    weightOz: number;
    weightLbs: number;
    lengthIn: number;
    widthIn: number;
    heightIn: number;
    totalItems: number;
  };
  destination: { postalCode: string; countryCode: string };
  origin: { postalCode: string; countryCode: string };
};

const CARRIERS: {
  id: CarrierId;
  carrierName: string;
  quote: (ctx: CarrierContext) => Promise<RateOption[]>;
}[] = [
  { id: 'usps', carrierName: 'USPS', quote: quoteUsps },
  { id: 'ups', carrierName: 'UPS', quote: quoteUps },
  { id: 'fedex', carrierName: 'FedEx', quote: quoteFedex }
];

export async function getShippingRates(
  env: WorkerEnv,
  input: {
    address: {
      name?: string;
      addressLine1: string;
      addressLine2?: string;
      city: string;
      region?: string;
      postalCode: string;
      country: string;
    };
    items: { quantity: number }[];
  }
): Promise<ShippingRatesResult> {
  const origin: ShippingAddress = getOrigin(env);
  const destination = normalizeDestination(input.address);
  const pkg: PackageSpec = calculatePackage(env, input.items);
  const ctx: CarrierContext = { env, origin, destination, pkg };

  const settled = await Promise.all(
    CARRIERS.map(async (carrier) => {
      try {
        const options = await carrier.quote(ctx);
        return { carrier, options, error: null as string | null };
      } catch (err) {
        return {
          carrier,
          options: [] as RateOption[],
          error: err instanceof Error ? err.message : 'Rate request failed'
        };
      }
    })
  );

  const unavailable: CarrierUnavailableJson[] = [];
  const rawRates: RateOption[] = [];
  for (const result of settled) {
    if (result.error) {
      unavailable.push({
        carrier: result.carrier.id,
        carrierName: result.carrier.carrierName,
        message: result.error
      });
    } else if (result.options.length === 0) {
      unavailable.push({
        carrier: result.carrier.id,
        carrierName: result.carrier.carrierName,
        message: 'No rates returned for this address.'
      });
    } else {
      rawRates.push(...result.options);
    }
  }

  const rates: ShippingRateJson[] = await Promise.all(
    rawRates.map(async (rate) => {
      const quoteToken = await createShippingQuoteToken(env, {
        carrier: rate.carrier,
        carrierName: rate.carrierName,
        serviceCode: rate.serviceCode,
        serviceName: rate.serviceName,
        amountCents: rate.amountCents,
        currency: rate.currency,
        weightOz: pkg.weightOz,
        postalCode: destination.postalCode,
        countryCode: destination.country
      });
      return {
        ...rate,
        id: `${rate.carrier}:${rate.serviceCode}`,
        quoteToken
      };
    })
  );

  rates.sort(
    (a, b) =>
      a.amountCents - b.amountCents ||
      a.carrierName.localeCompare(b.carrierName) ||
      a.serviceName.localeCompare(b.serviceName)
  );

  return {
    rates,
    unavailable,
    package: {
      weightOz: pkg.weightOz,
      weightLbs: pkg.weightLbs,
      lengthIn: pkg.lengthIn,
      widthIn: pkg.widthIn,
      heightIn: pkg.heightIn,
      totalItems: pkg.totalItems
    },
    destination: { postalCode: destination.postalCode, countryCode: destination.country },
    origin: { postalCode: origin.postalCode, countryCode: origin.country }
  };
}
