import type { WorkerEnv } from '../utils/cors';
import type { PackageSpec, ShippingAddress } from './config';

export type CarrierId = 'usps' | 'ups' | 'fedex';

export type RateOption = {
  carrier: CarrierId;
  carrierName: string;
  serviceCode: string;
  serviceName: string;
  amountCents: number;
  currency: string;
  transitDays: number | null;
  estimatedDelivery: string | null;
};

export type CarrierContext = {
  env: WorkerEnv;
  origin: ShippingAddress;
  destination: ShippingAddress;
  pkg: PackageSpec;
};
