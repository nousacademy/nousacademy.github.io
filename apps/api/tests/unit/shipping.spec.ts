import { describe, it, expect, vi, afterEach } from 'vitest';
import { handleShippingRates } from '../../src/router/shipping';
import {
  ShippingInputError,
  calculatePackage,
  normalizeCountryCode,
  normalizeDestination,
  normalizeStateCode
} from '../../src/shipping/config';
import { createShippingQuoteToken, verifyShippingQuoteToken } from '../../src/shipping/quote';
import { getShippingRates } from '../../src/shipping/rates';

const baseEnv = {
  SHIP_FROM_NAME: 'Nous Academy',
  SHIP_FROM_LINE1: '1 Studio Way',
  SHIP_FROM_CITY: 'Austin',
  SHIP_FROM_STATE: 'Texas',
  SHIP_FROM_POSTAL_CODE: '78701',
  SHIP_FROM_COUNTRY: 'United States',
  USPS_CLIENT_ID: 'usps-id',
  USPS_CLIENT_SECRET: 'usps-secret',
  UPS_CLIENT_ID: 'ups-id',
  UPS_CLIENT_SECRET: 'ups-secret',
  UPS_ACCOUNT_NUMBER: 'A1B2C3',
  FEDEX_CLIENT_ID: 'fedex-id',
  FEDEX_CLIENT_SECRET: 'fedex-secret',
  FEDEX_ACCOUNT_NUMBER: '123456789',
  ADMIN_PASSWORD: 'test-admin-password'
};

const address = {
  name: 'Ada Lovelace',
  addressLine1: '456 Congress Ave',
  addressLine2: '',
  city: 'Austin',
  region: 'Texas',
  postalCode: '78701',
  country: 'United States'
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mockCarrierFetch(options: { failFedex?: boolean } = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    calls.push({ url, init });
    const json = (data: unknown, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json' }
      });

    if (url.endsWith('/oauth2/v3/token')) {
      return json({ access_token: 'usps-token', expires_in: 28800 });
    }
    if (url.endsWith('/prices/v3/total-rates/search')) {
      return json({
        rateOptions: [
          {
            mailClass: 'USPS_GROUND_ADVANTAGE',
            totalBasePrice: 6.5,
            totalPrice: 6.5,
            rates: [
              {
                mailClass: 'USPS_GROUND_ADVANTAGE',
                description: 'USPS Ground Advantage',
                price: 6.5
              }
            ]
          },
          {
            mailClass: 'PRIORITY_MAIL',
            totalBasePrice: 9.2,
            totalPrice: 9.2,
            rates: [{ mailClass: 'PRIORITY_MAIL', description: 'Priority Mail', price: 9.2 }]
          }
        ]
      });
    }
    if (url.endsWith('/security/v1/oauth/token')) {
      return json({ access_token: 'ups-token', expires_in: 3600 });
    }
    if (url.includes('/api/rating/v2409/Shop')) {
      return json({
        RateResponse: {
          Response: { ResponseStatus: { Code: '1' } },
          RatedShipment: [
            {
              Service: { Code: '03', Description: '' },
              TotalCharges: { CurrencyCode: 'USD', MonetaryValue: '12.40' },
              GuaranteedDelivery: { BusinessDaysInTransit: '4' }
            },
            {
              Service: { Code: '02', Description: '2nd Day Air' },
              TotalCharges: { CurrencyCode: 'USD', MonetaryValue: '20.00' }
            }
          ]
        }
      });
    }
    if (url.endsWith('/oauth/token')) {
      return json({ access_token: 'fedex-token', expires_in: 3600 });
    }
    if (url.endsWith('/rate/v1/rates/quotes')) {
      if (options.failFedex) {
        return json({ errors: [{ message: 'FedEx service unavailable' }] }, 503);
      }
      return json({
        output: {
          rateReplyDetails: [
            {
              serviceType: 'FEDEX_GROUND',
              serviceName: 'FedEx Ground',
              transitTime: 'THREE_DAYS',
              ratedShipmentDetails: [
                { rateType: 'LIST', totalNetCharge: { amount: 11.5, currency: 'USD' } },
                { rateType: 'ACCOUNT', totalNetCharge: { amount: 9.5, currency: 'USD' } }
              ]
            },
            {
              serviceType: 'FEDEX_EXPRESS_SAVER',
              serviceName: 'FedEx Express Saver',
              ratedShipmentDetails: [
                { rateType: 'ACCOUNT', totalNetCharge: { amount: 18, currency: 'USD' } }
              ]
            }
          ]
        }
      });
    }
    return json({ error: { message: `unexpected ${url}` } }, 500);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { calls };
}

describe('shipping normalization and package sizing', () => {
  it('normalizes countries, US states and computes weight from item count', () => {
    expect(normalizeCountryCode('United States')).toBe('US');
    expect(normalizeCountryCode('usa')).toBe('US');
    expect(normalizeCountryCode('ca')).toBe('CA');
    expect(normalizeCountryCode('Narnia')).toBeNull();
    expect(normalizeStateCode('California')).toBe('CA');
    expect(normalizeStateCode('ny')).toBe('NY');

    const dest = normalizeDestination(address);
    expect(dest).toMatchObject({ region: 'TX', country: 'US', postalCode: '78701' });
    expect(() =>
      normalizeDestination({ ...address, country: 'Narnia' })
    ).toThrow(ShippingInputError);

    expect(calculatePackage(baseEnv, [{ quantity: 2 }])).toMatchObject({
      totalItems: 2,
      weightOz: 16,
      weightLbs: 1,
      lengthIn: 12,
      widthIn: 9,
      heightIn: 1
    });
  });
});

describe('getShippingRates', () => {
  it('quotes all three carriers, sorts by price and signs quotes', async () => {
    const { calls } = mockCarrierFetch();
    const result = await getShippingRates(baseEnv, {
      address,
      items: [{ quantity: 2 }]
    });

    expect(result.unavailable).toEqual([]);
    expect(result.rates.map((rate) => [rate.carrier, rate.serviceName, rate.amountCents])).toEqual([
      ['usps', 'USPS Ground Advantage', 650],
      ['usps', 'Priority Mail', 920],
      ['fedex', 'FedEx Ground', 950],
      ['ups', 'UPS Ground', 1240],
      ['fedex', 'FedEx Express Saver', 1800],
      ['ups', '2nd Day Air', 2000]
    ]);
    const fedexGround = result.rates.find((rate) => rate.serviceName === 'FedEx Ground');
    expect(fedexGround).toMatchObject({
      carrier: 'fedex',
      serviceCode: 'FEDEX_GROUND',
      currency: 'USD',
      transitDays: 3,
      estimatedDelivery: '3 business days'
    });
    const upsGround = result.rates.find((rate) => rate.serviceName === 'UPS Ground');
    expect(upsGround).toMatchObject({ transitDays: 4, estimatedDelivery: '4 business days' });

    expect(result.package).toMatchObject({ weightOz: 16, weightLbs: 1, totalItems: 2 });
    expect(result.origin).toEqual({ postalCode: '78701', countryCode: 'US' });
    expect(result.destination).toEqual({ postalCode: '78701', countryCode: 'US' });

    for (const rate of result.rates) {
      expect(rate.quoteToken).toBeTruthy();
      const quote = await verifyShippingQuoteToken(baseEnv, rate.quoteToken!);
      expect(quote).toMatchObject({
        carrier: rate.carrier,
        serviceCode: rate.serviceCode,
        amountCents: rate.amountCents,
        weightOz: 16,
        postalCode: '78701',
        countryCode: 'US'
      });
    }

    // Verify carrier request shapes.
    const uspsReq = calls.find((call) => call.url.endsWith('/prices/v3/total-rates/search'))!;
    const uspsBody = JSON.parse(String(uspsReq.init.body));
    expect(uspsBody).toMatchObject({
      originZIPCode: '78701',
      destinationZIPCode: '78701',
      weight: 1,
      mailClasses: ['USPS_GROUND_ADVANTAGE', 'PRIORITY_MAIL', 'PRIORITY_MAIL_EXPRESS'],
      priceType: 'RETAIL'
    });

    const upsReq = calls.find((call) => call.url.includes('/api/rating/v2409/Shop'))!;
    const upsBody = JSON.parse(String(upsReq.init.body));
    expect(upsBody.RateRequest.Shipment.Shipper.ShipperNumber).toBe('A1B2C3');
    expect(upsBody.RateRequest.Shipment.ShipTo.Address).toMatchObject({
      City: 'Austin',
      StateProvinceCode: 'TX',
      PostalCode: '78701',
      CountryCode: 'US'
    });
    expect(upsBody.RateRequest.Shipment.ShipTo.Address.ResidentialAddressIndicator).toBe('');
    expect(upsBody.RateRequest.Shipment.Package[0].PackageWeight.Weight).toBe('1');

    const fedexReq = calls.find((call) => call.url.endsWith('/rate/v1/rates/quotes'))!;
    const fedexBody = JSON.parse(String(fedexReq.init.body));
    expect(fedexBody.accountNumber.value).toBe('123456789');
    expect(fedexBody.requestedShipment.recipient.address).toMatchObject({
      city: 'Austin',
      stateOrProvinceCode: 'TX',
      postalCode: '78701',
      countryCode: 'US',
      residential: true
    });
    expect(fedexBody.requestedShipment.requestedPackageLineItems[0].weight).toEqual({
      units: 'LB',
      value: 1
    });
  });

  it('reports unconfigured carriers and individual carrier failures without failing the response', async () => {
    mockCarrierFetch({ failFedex: true });
    const result = await getShippingRates(
      { ADMIN_PASSWORD: 'pw', SHIPPING_QUOTE_SECRET: 'quote-secret' },
      { address, items: [{ quantity: 1 }] }
    );
    expect(result.rates).toEqual([]);
    expect(result.unavailable).toHaveLength(3);
    expect(result.unavailable.map((entry) => entry.carrier)).toEqual(['usps', 'ups', 'fedex']);
    expect(result.unavailable.every((entry) => /not configured/i.test(entry.message))).toBe(true);

    mockCarrierFetch();
    const partial = await getShippingRates(
      {
        ...baseEnv,
        USPS_CLIENT_ID: undefined,
        USPS_CLIENT_SECRET: undefined,
        UPS_CLIENT_ID: undefined,
        UPS_CLIENT_SECRET: undefined,
        UPS_ACCOUNT_NUMBER: undefined
      },
      { address, items: [{ quantity: 1 }] }
    );
    expect(partial.rates.map((rate) => rate.carrier)).toEqual(['fedex', 'fedex']);
    expect(partial.unavailable.map((entry) => entry.carrier)).toEqual(['usps', 'ups']);
  });

  it('marks a failing configured carrier in unavailable and keeps the others', async () => {
    mockCarrierFetch({ failFedex: true });
    const result = await getShippingRates(baseEnv, { address, items: [{ quantity: 1 }] });
    expect(result.rates.map((rate) => rate.carrier)).toContain('usps');
    expect(result.rates.map((rate) => rate.carrier)).toContain('ups');
    expect(result.rates.map((rate) => rate.carrier)).not.toContain('fedex');
    const fedexError = result.unavailable.find((entry) => entry.carrier === 'fedex');
    expect(fedexError?.message).toContain('FedEx request failed (503)');
  });
});

describe('shipping quote tokens', () => {
  const payload = {
    carrier: 'ups',
    carrierName: 'UPS',
    serviceCode: '03',
    serviceName: 'UPS Ground',
    amountCents: 1240,
    currency: 'USD',
    weightOz: 16,
    postalCode: '78701',
    countryCode: 'US'
  };

  it('verifies valid tokens and rejects tampered, expired or wrong-secret tokens', async () => {
    const token = await createShippingQuoteToken(baseEnv, payload);
    expect(token).toBeTruthy();
    expect(await verifyShippingQuoteToken(baseEnv, token!)).toMatchObject(payload);
    expect(await verifyShippingQuoteToken({ ...baseEnv, ADMIN_PASSWORD: 'other' }, token!)).toBeNull();
    const [encoded, sig] = token!.split('.');
    const tampered = `${encoded}.${sig.slice(0, -2)}xx`;
    expect(await verifyShippingQuoteToken(baseEnv, tampered)).toBeNull();
    const expired = await createShippingQuoteToken(baseEnv, payload, -10);
    expect(await verifyShippingQuoteToken(baseEnv, expired!)).toBeNull();
    expect(await verifyShippingQuoteToken(baseEnv, 'not-a-token')).toBeNull();
  });
});

describe('handleShippingRates route', () => {
  it('returns rates JSON and validates request bodies', async () => {
    mockCarrierFetch();
    const res = await handleShippingRates(
      new Request('http://x/api/v1/store/shipping/rates', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ address, items: [{ slug: 'tee', variantId: null, quantity: 1 }] })
      }),
      baseEnv as never
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { rates: unknown[]; unavailable: unknown[] };
    expect(data.rates.length).toBeGreaterThan(0);
    expect(data.unavailable).toEqual([]);

    const badJson = await handleShippingRates(
      new Request('http://x/', { method: 'POST', body: '{' }),
      baseEnv as never
    );
    expect(badJson.status).toBe(400);

    const badCountry = await handleShippingRates(
      new Request('http://x/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          address: { ...address, country: 'Narnia' },
          items: [{ slug: 'tee', quantity: 1 }]
        })
      }),
      baseEnv as never
    );
    expect(badCountry.status).toBe(400);
    const err = (await badCountry.json()) as { error: { message: string } };
    expect(err.error.message).toMatch(/country code/i);
  });
});
