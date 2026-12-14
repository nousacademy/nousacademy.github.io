import { isSandbox, type ShippingAddress } from '../config';
import { carrierFailure, CarrierNotConfiguredError, requestJson } from '../http';
import type { CarrierContext, RateOption } from '../types';

type CachedToken = { token: string; expiresAt: number };
const tokenCache = new Map<string, CachedToken>();

const MAIL_CLASSES = ['USPS_GROUND_ADVANTAGE', 'PRIORITY_MAIL', 'PRIORITY_MAIL_EXPRESS'];

const SERVICE_NAMES: Record<string, string> = {
  USPS_GROUND_ADVANTAGE: 'USPS Ground Advantage',
  PRIORITY_MAIL: 'Priority Mail',
  PRIORITY_MAIL_EXPRESS: 'Priority Mail Express',
  PARCEL_SELECT: 'USPS Parcel Select',
  FIRST_CLASS_PACKAGE_SERVICE: 'First-Class Package Service',
  MEDIA_MAIL: 'Media Mail',
  LIBRARY_MAIL: 'Library Mail',
  BOUND_PRINTED_MATTER: 'Bound Printed Matter'
};

function humanClass(raw: string): string {
  const key = raw.trim().toUpperCase();
  if (SERVICE_NAMES[key]) return SERVICE_NAMES[key];
  return key
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
}

function zipValue(address: ShippingAddress): string {
  return address.postalCode.trim();
}

function isValidUsZip(zip: string): boolean {
  return /^\d{5}(?:-\d{4})?$/.test(zip);
}

async function getToken(env: CarrierContext['env'], host: string, force = false): Promise<string> {
  const clientId = env.USPS_CLIENT_ID;
  const clientSecret = env.USPS_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new CarrierNotConfiguredError(
      'USPS is not configured (set USPS_CLIENT_ID and USPS_CLIENT_SECRET).'
    );
  }
  const cacheKey = `usps:${host}:${clientId}`;
  const cached = tokenCache.get(cacheKey);
  if (!force && cached && cached.expiresAt > Date.now() + 30_000) return cached.token;

  const res = await requestJson(`${host}/oauth2/v3/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'client_credentials'
    })
  });
  if (!res.ok) throw carrierFailure('USPS', res);
  const token = res.data?.access_token;
  if (typeof token !== 'string' || !token) {
    throw new Error('USPS authentication did not return an access token.');
  }
  const expiresIn = Number(res.data?.expires_in);
  const ttl = Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 28_800;
  tokenCache.set(cacheKey, {
    token,
    expiresAt: Date.now() + Math.max(60, ttl - 60) * 1000
  });
  return token;
}

export async function quoteUsps(ctx: CarrierContext): Promise<RateOption[]> {
  const { env, origin, destination, pkg } = ctx;
  const host = isSandbox(env, 'usps') ? 'https://apis-tem.usps.com' : 'https://apis.usps.com';
  const originZip = zipValue(origin);
  const destinationZip = zipValue(destination);

  if (!originZip || !isValidUsZip(originZip)) {
    throw new CarrierNotConfiguredError(
      'USPS origin ZIP is not configured (set SHIP_FROM_POSTAL_CODE to a US ZIP code).'
    );
  }
  if (destination.country !== 'US') {
    throw new Error('USPS rates are available for US addresses only.');
  }
  if (!isValidUsZip(destinationZip)) {
    throw new Error('USPS requires a valid US ZIP code for the destination.');
  }

  const body: Record<string, unknown> = {
    originZIPCode: originZip,
    destinationZIPCode: destinationZip,
    weight: pkg.weightLbs,
    length: pkg.lengthIn,
    width: pkg.widthIn,
    height: pkg.heightIn,
    mailClasses: MAIL_CLASSES,
    priceType: (env.USPS_PRICE_TYPE || 'RETAIL').toUpperCase(),
    mailingDate: new Date().toISOString().slice(0, 10)
  };
  if (env.USPS_ACCOUNT_NUMBER) {
    body.accountNumber = env.USPS_ACCOUNT_NUMBER.trim();
    if (env.USPS_ACCOUNT_TYPE) body.accountType = env.USPS_ACCOUNT_TYPE.trim();
  }

  const send = (token: string) =>
    requestJson(`${host}/prices/v3/total-rates/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

  let token = await getToken(env, host);
  let res = await send(token);
  if (res.status === 401) {
    token = await getToken(env, host, true);
    res = await send(token);
  }
  if (!res.ok) throw carrierFailure('USPS', res);

  const data = res.data;
  const rawRates: any[] = [];
  if (Array.isArray(data?.rateOptions)) {
    for (const option of data.rateOptions) {
      const embedded = Array.isArray(option?.rates) ? option.rates : [];
      if (embedded.length) {
        for (const rate of embedded) {
          rawRates.push({
            ...rate,
            fallbackPrice: option.totalPrice ?? option.totalBasePrice,
            fallbackClass: option.mailClass
          });
        }
      } else {
        rawRates.push(option);
      }
    }
  }
  if (!rawRates.length && Array.isArray(data?.rates)) rawRates.push(...data.rates);

  // USPS returns flat-rate envelopes/boxes alongside standard weight-based
  // services. Prefer standard "Single-piece" rates so we don't quote a
  // flat-rate box/envelope we don't intend to ship in.
  const singlePiece = rawRates.filter((rate) => {
    const description = String(rate?.description ?? '');
    return /single[\s-]?piece/i.test(description) && !/flat\s*rate/i.test(description);
  });
  const usableRates = singlePiece.length ? singlePiece : rawRates;

  const byService = new Map<string, RateOption>();
  for (const rate of usableRates) {
    const mailClass = String(rate?.mailClass ?? rate?.fallbackClass ?? '').trim();
    const description = String(rate?.description ?? '').trim();
    const rawServiceCode = mailClass || description || String(rate?.SKU ?? '');
    // Normalize USPS SKU-style service codes to their mail class when present.
    const serviceCode = mailClass || rawServiceCode;
    const serviceName = mailClass ? humanClass(mailClass) : description || humanClass(serviceCode);
    const price = Number(
      rate?.price ?? rate?.totalBasePrice ?? rate?.fallbackPrice ?? rate?.totalPrice
    );
    if (!serviceCode || !Number.isFinite(price) || price < 0) continue;
    const amountCents = Math.round(price * 100);
    if (!Number.isFinite(amountCents)) continue;
    const option: RateOption = {
      carrier: 'usps',
      carrierName: 'USPS',
      serviceCode,
      serviceName,
      amountCents,
      currency: 'USD',
      transitDays: null,
      estimatedDelivery: null
    };
    const existing = byService.get(serviceCode);
    if (!existing || option.amountCents < existing.amountCents) {
      byService.set(serviceCode, option);
    }
  }
  return [...byService.values()];
}
