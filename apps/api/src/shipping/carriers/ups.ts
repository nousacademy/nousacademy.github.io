import { isSandbox } from '../config';
import { base64Basic, carrierFailure, CarrierNotConfiguredError, requestJson } from '../http';
import type { CarrierContext, RateOption } from '../types';

type CachedToken = { token: string; expiresAt: number };
const tokenCache = new Map<string, CachedToken>();

const SERVICE_NAMES: Record<string, string> = {
  '01': 'UPS Next Day Air',
  '02': 'UPS 2nd Day Air',
  '03': 'UPS Ground',
  '07': 'UPS Worldwide Express',
  '08': 'UPS Worldwide Expedited',
  '11': 'UPS Standard',
  '12': 'UPS 3 Day Select',
  '13': 'UPS Next Day Air Saver',
  '14': 'UPS Next Day Air Early',
  '54': 'UPS Worldwide Express Plus',
  '59': 'UPS 2nd Day Air A.M.',
  '65': 'UPS Worldwide Saver'
};

function upsAddress(address: CarrierContext['destination'], residential = false) {
  const lines = [address.addressLine1, address.addressLine2].filter((line) => line.trim());
  const out: Record<string, unknown> = {
    AddressLine: lines,
    City: address.city,
    PostalCode: address.postalCode,
    CountryCode: address.country
  };
  if (address.region) out.StateProvinceCode = address.region;
  if (residential) out.ResidentialAddressIndicator = '';
  return out;
}

async function getToken(env: CarrierContext['env'], host: string, force = false): Promise<string> {
  const clientId = env.UPS_CLIENT_ID;
  const clientSecret = env.UPS_CLIENT_SECRET;
  const accountNumber = env.UPS_ACCOUNT_NUMBER;
  if (!clientId || !clientSecret || !accountNumber) {
    throw new CarrierNotConfiguredError(
      'UPS is not configured (set UPS_CLIENT_ID, UPS_CLIENT_SECRET and UPS_ACCOUNT_NUMBER).'
    );
  }
  const cacheKey = `ups:${host}:${clientId}`;
  const cached = tokenCache.get(cacheKey);
  if (!force && cached && cached.expiresAt > Date.now() + 30_000) return cached.token;

  const headers: Record<string, string> = {
    Authorization: `Basic ${base64Basic(`${clientId}:${clientSecret}`)}`,
    'Content-Type': 'application/x-www-form-urlencoded',
    'x-merchant-id': accountNumber.trim()
  };
  const res = await requestJson(`${host}/security/v1/oauth/token`, {
    method: 'POST',
    headers,
    body: 'grant_type=client_credentials'
  });
  if (!res.ok) throw carrierFailure('UPS', res);
  const token = res.data?.access_token;
  if (typeof token !== 'string' || !token) {
    throw new Error('UPS authentication did not return an access token.');
  }
  const expiresIn = Number(res.data?.expires_in);
  const ttl = Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600;
  tokenCache.set(cacheKey, {
    token,
    expiresAt: Date.now() + Math.max(60, ttl - 60) * 1000
  });
  return token;
}

function chargeAmount(entry: any): { cents: number; currency: string } | null {
  const charge =
    entry?.NegotiatedRateCharges?.TotalCharge ?? entry?.TotalCharges ?? null;
  if (!charge) return null;
  const amount = Number(charge.MonetaryValue);
  if (!Number.isFinite(amount) || amount < 0) return null;
  const currency =
    typeof charge.CurrencyCode === 'string' && charge.CurrencyCode
      ? charge.CurrencyCode.toUpperCase()
      : 'USD';
  return { cents: Math.round(amount * 100), currency };
}

export async function quoteUps(ctx: CarrierContext): Promise<RateOption[]> {
  const { env, origin, destination, pkg } = ctx;
  const host = isSandbox(env, 'ups') ? 'https://wwwcie.ups.com' : 'https://onlinetools.ups.com';
  const accountNumber = (env.UPS_ACCOUNT_NUMBER || '').trim();

  if (!origin.postalCode || !origin.addressLine1 || !origin.city || !origin.region) {
    throw new CarrierNotConfiguredError(
      'UPS origin is not configured (set SHIP_FROM_LINE1, SHIP_FROM_CITY, SHIP_FROM_STATE and SHIP_FROM_POSTAL_CODE).'
    );
  }
  if (destination.country === 'US' && !destination.region) {
    throw new Error('UPS requires a state/region for US addresses.');
  }

  const requestBody = {
    RateRequest: {
      Request: {
        RequestOption: 'Shop',
        TransactionReference: { CustomerContext: `nous-${Date.now()}` }
      },
      Shipment: {
        Shipper: {
          Name: origin.name,
          ShipperNumber: accountNumber,
          Address: upsAddress(origin)
        },
        ShipTo: {
          Name: destination.name || 'Customer',
          Address: upsAddress(destination, true)
        },
        ShipFrom: {
          Name: origin.name,
          Address: upsAddress(origin)
        },
        PaymentDetails: {
          ShipmentCharge: [
            {
              Type: '01',
              BillShipper: { AccountNumber: accountNumber }
            }
          ]
        },
        Package: [
          {
            PackagingType: { Code: '02', Description: 'Customer Supplied Package' },
            Dimensions: {
              UnitOfMeasurement: { Code: 'IN', Description: 'Inches' },
              Length: String(pkg.lengthIn),
              Width: String(pkg.widthIn),
              Height: String(pkg.heightIn)
            },
            PackageWeight: {
              UnitOfMeasurement: { Code: 'LBS', Description: 'Pounds' },
              Weight: String(pkg.weightLbs)
            }
          }
        ]
      }
    }
  };

  const send = (token: string) =>
    requestJson(`${host}/api/rating/v2409/Shop`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        transId: crypto.randomUUID().replace(/-/g, '').slice(0, 32),
        transactionSrc: 'NousAcademy'
      },
      body: JSON.stringify(requestBody)
    });

  let token = await getToken(env, host);
  let res = await send(token);
  if (res.status === 401) {
    token = await getToken(env, host, true);
    res = await send(token);
  }
  if (!res.ok) throw carrierFailure('UPS', res);

  const data = res.data;
  const raw = data?.RateResponse?.RatedShipment;
  const rated = Array.isArray(raw) ? raw : raw ? [raw] : [];
  if (!rated.length && data?.response?.errors?.length) {
    throw carrierFailure('UPS', { status: 200, data, text: res.text });
  }

  const byService = new Map<string, RateOption>();
  for (const entry of rated) {
    const code = String(entry?.Service?.Code ?? '').trim();
    if (!code) continue;
    const amount = chargeAmount(entry);
    if (!amount) continue;
    const description = String(entry?.Service?.Description ?? '').trim();
    const serviceName = description || SERVICE_NAMES[code] || `UPS Service ${code}`;
    const daysRaw = Number(entry?.GuaranteedDelivery?.BusinessDaysInTransit);
    const transitDays = Number.isFinite(daysRaw) && daysRaw > 0 ? Math.round(daysRaw) : null;
    const option: RateOption = {
      carrier: 'ups',
      carrierName: 'UPS',
      serviceCode: code,
      serviceName,
      amountCents: amount.cents,
      currency: amount.currency,
      transitDays,
      estimatedDelivery:
        transitDays !== null
          ? `${transitDays} business day${transitDays === 1 ? '' : 's'}`
          : null
    };
    const existing = byService.get(code);
    if (!existing || option.amountCents < existing.amountCents) {
      byService.set(code, option);
    }
  }
  return [...byService.values()];
}
