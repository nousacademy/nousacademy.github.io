import { isSandbox } from '../config';
import { carrierFailure, CarrierNotConfiguredError, requestJson } from '../http';
import type { CarrierContext, RateOption } from '../types';

type CachedToken = { token: string; expiresAt: number };
const tokenCache = new Map<string, CachedToken>();

const TRANSIT_WORDS: Record<string, number> = {
  ONE_DAY: 1,
  TWO_DAYS: 2,
  THREE_DAYS: 3,
  FOUR_DAYS: 4,
  FIVE_DAYS: 5,
  SIX_DAYS: 6,
  SEVEN_DAYS: 7,
  EIGHT_DAYS: 8,
  NINE_DAYS: 9,
  TEN_DAYS: 10
};

async function getToken(env: CarrierContext['env'], host: string, force = false): Promise<string> {
  const clientId = env.FEDEX_CLIENT_ID;
  const clientSecret = env.FEDEX_CLIENT_SECRET;
  const accountNumber = env.FEDEX_ACCOUNT_NUMBER;
  if (!clientId || !clientSecret || !accountNumber) {
    throw new CarrierNotConfiguredError(
      'FedEx is not configured (set FEDEX_CLIENT_ID, FEDEX_CLIENT_SECRET and FEDEX_ACCOUNT_NUMBER).'
    );
  }
  const cacheKey = `fedex:${host}:${clientId}`;
  const cached = tokenCache.get(cacheKey);
  if (!force && cached && cached.expiresAt > Date.now() + 30_000) return cached.token;

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret
  }).toString();
  const res = await requestJson(
    `${host}/oauth/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    },
    12_000
  );
  if (!res.ok) throw carrierFailure('FedEx', res);
  const token = res.data?.access_token;
  if (typeof token !== 'string' || !token) {
    throw new Error('FedEx authentication did not return an access token.');
  }
  const expiresIn = Number(res.data?.expires_in);
  const ttl = Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600;
  tokenCache.set(cacheKey, {
    token,
    expiresAt: Date.now() + Math.max(60, ttl - 60) * 1000
  });
  return token;
}

function fedexAddress(address: CarrierContext['destination'], residential: boolean) {
  const lines = [address.addressLine1, address.addressLine2].filter((line) => line.trim());
  const out: Record<string, unknown> = {
    streetLines: lines,
    city: address.city,
    postalCode: address.postalCode,
    countryCode: address.country,
    residential
  };
  if (address.region) out.stateOrProvinceCode = address.region;
  return out;
}

function transitInfo(detail: any): { transitDays: number | null; estimatedDelivery: string | null } {
  const commit = detail?.commit;
  const fromCommit = commit?.transitDays;
  if (typeof fromCommit === 'string' && fromCommit.trim()) {
    return { transitDays: null, estimatedDelivery: fromCommit.trim() };
  }
  if (fromCommit && typeof fromCommit === 'object') {
    const description = typeof fromCommit.description === 'string' ? fromCommit.description.trim() : '';
    const count = Number(fromCommit.value ?? fromCommit.count);
    if (description) return { transitDays: null, estimatedDelivery: description };
    if (Number.isFinite(count) && count > 0) {
      const days = Math.round(count);
      return {
        transitDays: days,
        estimatedDelivery: `${days} business day${days === 1 ? '' : 's'}`
      };
    }
  }
  const transit = typeof detail?.transitTime === 'string' ? detail.transitTime.trim() : '';
  if (transit) {
    const days = TRANSIT_WORDS[transit.toUpperCase()];
    if (days) {
      return {
        transitDays: days,
        estimatedDelivery: `${days} business day${days === 1 ? '' : 's'}`
      };
    }
    return {
      transitDays: null,
      estimatedDelivery: transit.replace(/_/g, ' ').toLowerCase()
    };
  }
  return { transitDays: null, estimatedDelivery: null };
}

function cheapestNetCharge(detail: any): { cents: number; currency: string } | null {
  const entries = Array.isArray(detail?.ratedShipmentDetails) ? detail.ratedShipmentDetails : [];
  let best: { cents: number; currency: string } | null = null;
  for (const entry of entries) {
    const charge = entry?.totalNetCharge;
    if (!charge) continue;
    const amount = Number(charge.amount ?? charge.Amount ?? charge);
    if (!Number.isFinite(amount) || amount < 0) continue;
    const currency =
      typeof charge.currency === 'string' && charge.currency
        ? charge.currency.toUpperCase()
        : 'USD';
    const candidate = { cents: Math.round(amount * 100), currency };
    if (!best || candidate.cents < best.cents) best = candidate;
  }
  return best;
}

export async function quoteFedex(ctx: CarrierContext): Promise<RateOption[]> {
  const { env, origin, destination, pkg } = ctx;
  const sandboxHost = (() => {
    const raw = (env.FEDEX_TEST_URL || '').trim();
    if (!raw) return 'https://apis-sandbox.fedex.com';
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' ? url.origin : 'https://apis-sandbox.fedex.com';
    } catch {
      return 'https://apis-sandbox.fedex.com';
    }
  })();
  const host = isSandbox(env, 'fedex') ? sandboxHost : 'https://apis.fedex.com';
  const accountNumber = (env.FEDEX_ACCOUNT_NUMBER || '').trim();

  if (!origin.postalCode || !origin.addressLine1 || !origin.city || !origin.region) {
    throw new CarrierNotConfiguredError(
      'FedEx origin is not configured (set SHIP_FROM_LINE1, SHIP_FROM_CITY, SHIP_FROM_STATE and SHIP_FROM_POSTAL_CODE).'
    );
  }
  if (destination.country === 'US' && !destination.region) {
    throw new Error('FedEx requires a state/region for US addresses.');
  }

  const requestBody = {
    accountNumber: { value: accountNumber },
    rateRequestControlParameters: {
      returnTransitTimes: true,
      rateSortOrder: 'SERVICENAMETRADITIONAL'
    },
    requestedShipment: {
      shipper: {
        address: fedexAddress(origin, false)
      },
      recipient: {
        address: fedexAddress(destination, true)
      },
      pickupType: 'DROPOFF_AT_FEDEX_LOCATION',
      packagingType: 'YOUR_PACKAGING',
      preferredCurrency: 'USD',
      rateRequestType: ['ACCOUNT', 'LIST'],
      shipDateStamp: new Date().toISOString().slice(0, 10),
      requestedPackageLineItems: [
        {
          weight: { units: 'LB', value: pkg.weightLbs },
          dimensions: {
            length: pkg.lengthIn,
            width: pkg.widthIn,
            height: pkg.heightIn,
            units: 'IN'
          }
        }
      ]
    }
  };

  const send = (token: string) =>
    requestJson(
      `${host}/rate/v1/rates/quotes`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-locale': 'en_US',
          'X-customer-transaction-id': crypto.randomUUID()
        },
        body: JSON.stringify(requestBody)
      },
      15_000
    );

  // FedEx sandbox occasionally returns transient 503s or slow responses.
  const sendWithRetry = async (token: string) => {
    let lastRes: Awaited<ReturnType<typeof send>> | null = null;
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await send(token);
        if (res.ok || res.status === 401 || ![429, 502, 503, 504].includes(res.status)) {
          return res;
        }
        lastRes = res;
        lastError = null;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error('FedEx request failed');
        lastRes = null;
      }
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 400));
    }
    if (lastRes) return lastRes;
    throw lastError ?? new Error('FedEx request failed');
  };

  let token = await getToken(env, host);
  let res = await sendWithRetry(token);
  if (res.status === 401) {
    token = await getToken(env, host, true);
    res = await sendWithRetry(token);
  }
  if (!res.ok) throw carrierFailure('FedEx', res);

  const data = res.data;
  const details = Array.isArray(data?.output?.rateReplyDetails)
    ? data.output.rateReplyDetails
    : [];
  if (!details.length && Array.isArray(data?.errors) && data.errors.length) {
    throw carrierFailure('FedEx', { status: 200, data, text: res.text });
  }

  const byService = new Map<string, RateOption>();
  for (const detail of details) {
    const serviceCode = String(detail?.serviceType ?? '').trim();
    if (!serviceCode) continue;
    const amount = cheapestNetCharge(detail);
    if (!amount) continue;
    const serviceName =
      String(detail?.serviceName ?? '').trim() ||
      serviceCode
        .split('_')
        .filter(Boolean)
        .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
        .join(' ');
    const transit = transitInfo(detail);
    const option: RateOption = {
      carrier: 'fedex',
      carrierName: 'FedEx',
      serviceCode,
      serviceName,
      amountCents: amount.cents,
      currency: amount.currency,
      transitDays: transit.transitDays,
      estimatedDelivery: transit.estimatedDelivery
    };
    const existing = byService.get(serviceCode);
    if (!existing || option.amountCents < existing.amountCents) {
      byService.set(serviceCode, option);
    }
  }
  return [...byService.values()];
}
