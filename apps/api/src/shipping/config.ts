import type { WorkerEnv } from '../utils/cors';

export type ShippingAddress = {
  name: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export type PackageSpec = {
  weightOz: number;
  weightLbs: number;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  totalItems: number;
};

export class ShippingInputError extends Error {
  param: string;
  constructor(param: string, message: string) {
    super(message);
    this.name = 'ShippingInputError';
    this.param = param;
  }
}

const COUNTRY_CODES: Record<string, string> = {
  'united states': 'US',
  'united states of america': 'US',
  usa: 'US',
  us: 'US',
  'u.s.': 'US',
  'u.s.a.': 'US',
  canada: 'CA',
  mexico: 'MX',
  'united kingdom': 'GB',
  uk: 'GB',
  'great britain': 'GB',
  england: 'GB',
  ireland: 'IE',
  france: 'FR',
  germany: 'DE',
  spain: 'ES',
  italy: 'IT',
  netherlands: 'NL',
  belgium: 'BE',
  sweden: 'SE',
  norway: 'NO',
  denmark: 'DK',
  finland: 'FI',
  switzerland: 'CH',
  austria: 'AT',
  portugal: 'PT',
  poland: 'PL',
  greece: 'GR',
  turkey: 'TR',
  israel: 'IL',
  'united arab emirates': 'AE',
  uae: 'AE',
  'south africa': 'ZA',
  egypt: 'EG',
  india: 'IN',
  china: 'CN',
  'south korea': 'KR',
  japan: 'JP',
  australia: 'AU',
  'new zealand': 'NZ',
  brazil: 'BR',
  argentina: 'AR',
  chile: 'CL'
};

const US_STATES: Record<string, string> = {
  alabama: 'AL',
  alaska: 'AK',
  arizona: 'AZ',
  arkansas: 'AR',
  california: 'CA',
  colorado: 'CO',
  connecticut: 'CT',
  delaware: 'DE',
  florida: 'FL',
  georgia: 'GA',
  hawaii: 'HI',
  idaho: 'ID',
  illinois: 'IL',
  indiana: 'IN',
  iowa: 'IA',
  kansas: 'KS',
  kentucky: 'KY',
  louisiana: 'LA',
  maine: 'ME',
  maryland: 'MD',
  massachusetts: 'MA',
  michigan: 'MI',
  minnesota: 'MN',
  mississippi: 'MS',
  missouri: 'MO',
  montana: 'MT',
  nebraska: 'NE',
  nevada: 'NV',
  'new hampshire': 'NH',
  'new jersey': 'NJ',
  'new mexico': 'NM',
  'new york': 'NY',
  'north carolina': 'NC',
  'north dakota': 'ND',
  ohio: 'OH',
  oklahoma: 'OK',
  oregon: 'OR',
  pennsylvania: 'PA',
  'rhode island': 'RI',
  'south carolina': 'SC',
  'south dakota': 'SD',
  tennessee: 'TN',
  texas: 'TX',
  utah: 'UT',
  vermont: 'VT',
  virginia: 'VA',
  washington: 'WA',
  'west virginia': 'WV',
  wisconsin: 'WI',
  wyoming: 'WY',
  'district of columbia': 'DC',
  'puerto rico': 'PR'
};

export function normalizeCountryCode(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const mapped = COUNTRY_CODES[value.toLowerCase()];
  if (mapped) return mapped;
  if (/^[A-Za-z]{2}$/.test(value)) return value.toUpperCase();
  return null;
}

export function normalizeStateCode(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  return US_STATES[value.toLowerCase()] ?? value.toUpperCase();
}

export function normalizePostalCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, ' ');
}

function parsePositive(raw: string | undefined, fallback: number): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function getOrigin(env: WorkerEnv): ShippingAddress {
  return {
    name: (env.SHIP_FROM_NAME || 'Nous Academy').trim(),
    addressLine1: (env.SHIP_FROM_LINE1 || '').trim(),
    addressLine2: '',
    city: (env.SHIP_FROM_CITY || '').trim(),
    region: normalizeStateCode(env.SHIP_FROM_STATE || ''),
    postalCode: normalizePostalCode(env.SHIP_FROM_POSTAL_CODE || ''),
    country: normalizeCountryCode(env.SHIP_FROM_COUNTRY || 'US') ?? 'US'
  };
}

export function normalizeDestination(input: {
  name?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  region?: string;
  postalCode: string;
  country: string;
}): ShippingAddress {
  const country = normalizeCountryCode(input.country);
  if (!country) {
    throw new ShippingInputError(
      'address.country',
      'Use a 2-letter country code such as US (or a supported country name).'
    );
  }
  return {
    name: input.name?.trim() || 'Customer',
    addressLine1: input.addressLine1.trim(),
    addressLine2: (input.addressLine2 || '').trim(),
    city: input.city.trim(),
    region: normalizeStateCode(input.region || ''),
    postalCode: normalizePostalCode(input.postalCode),
    country
  };
}

export function calculatePackage(
  env: WorkerEnv,
  items: { quantity: number }[]
): PackageSpec {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  if (totalItems <= 0) {
    throw new ShippingInputError('items', 'Add at least one item to calculate shipping.');
  }
  const itemWeightOz = parsePositive(env.SHIP_ITEM_WEIGHT_OZ, 8);
  const weightOz = Math.max(1, Math.round(totalItems * itemWeightOz * 10) / 10);
  const weightLbs = Math.max(0.1, Math.round((weightOz / 16) * 100) / 100);
  if (weightLbs > 150) {
    throw new ShippingInputError('items', 'This order exceeds the 150 lb carrier limit.');
  }
  return {
    weightOz,
    weightLbs,
    lengthIn: parsePositive(env.SHIP_PACKAGE_LENGTH_IN, 12),
    widthIn: parsePositive(env.SHIP_PACKAGE_WIDTH_IN, 9),
    heightIn: parsePositive(env.SHIP_PACKAGE_HEIGHT_IN, 1),
    totalItems
  };
}

function truthy(value: string | undefined): boolean {
  const normalized = (value || '').trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export function isSandbox(env: WorkerEnv, carrier?: 'usps' | 'ups' | 'fedex'): boolean {
  if (truthy(env.SHIPPING_SANDBOX)) return true;
  if (carrier === 'usps') return truthy(env.USPS_SANDBOX);
  if (carrier === 'ups') return truthy(env.UPS_SANDBOX);
  if (carrier === 'fedex') return truthy(env.FEDEX_SANDBOX) || Boolean((env.FEDEX_TEST_URL || '').trim());
  return false;
}
