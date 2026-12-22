import { z } from 'zod';

export const SlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens');

export const ProductDetailSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(400)
});

export const ProductVariantInputSchema = z.object({
  id: z.string().trim().min(1).max(64).optional(),
  label: z.string().trim().min(1).max(40),
  stock: z.number().int().min(0).max(100000)
});

export const StorySectionSchema = z.object({
  heading: z.string().trim().min(1).max(140),
  paragraphs: z
    .array(z.string().trim().min(1).max(3000))
    .min(1)
    .max(20)
});

const ProductFieldsSchema = z.object({
  slug: SlugSchema,
  name: z.string().trim().min(1).max(140),
  /** Regular/original price in cents; becomes the price when no sale is set. */
  priceCents: z.number().int().min(0).max(100_000_000),
  /** Optional sale price in cents; must be lower than priceCents. */
  salePriceCents: z.number().int().min(0).max(100_000_000).nullable().default(null),
  lead: z.string().trim().max(1500).default(''),
  details: z.array(ProductDetailSchema).max(30).default([]),
  story: z.array(StorySectionSchema).max(30).default([]),
  variants: z.array(ProductVariantInputSchema).max(30).default([]),
  status: z.enum(['active', 'draft', 'archived']).default('active')
});

function refineProduct(
  value: {
    priceCents: number;
    salePriceCents?: number | null;
    variants?: { label: string }[];
  },
  ctx: z.RefinementCtx
) {
  if (
    value.salePriceCents !== null &&
    value.salePriceCents !== undefined &&
    value.salePriceCents >= value.priceCents
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['salePriceCents'],
      message: 'Sale price must be lower than the original price'
    });
  }
  if (value.variants) {
    const seen = new Set<string>();
    value.variants.forEach((variant, index) => {
      const key = variant.label.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', index, 'label'],
          message: 'Size labels must be unique'
        });
      }
      seen.add(key);
    });
  }
}

export const ProductCreateSchema = ProductFieldsSchema.superRefine(refineProduct);

export const ProductUpdateSchema = ProductFieldsSchema.omit({ slug: true }).superRefine(
  refineProduct
);

export const LoginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200)
});

export const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

export const ImageUploadSchema = z.object({
  dataBase64: z.string().min(16).regex(BASE64_RE),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  alt: z.string().trim().max(300).default('')
});

export const MAX_IMAGE_BYTES = 1_200_000;

export const OrderItemInputSchema = z.object({
  slug: SlugSchema,
  variantId: z.string().trim().min(1).max(64).nullable().optional().default(null),
  quantity: z.number().int().min(1).max(99)
});

export const OrderCustomerSchema = z.object({
  name: z.string().trim().min(1).max(140),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).default(''),
  addressLine1: z.string().trim().min(1).max(200),
  addressLine2: z.string().trim().max(200).default(''),
  city: z.string().trim().min(1).max(120),
  region: z.string().trim().max(120).default(''),
  postalCode: z.string().trim().min(1).max(40),
  country: z.string().trim().min(1).max(100)
});

export const OrderCreateSchema = z.object({
  customer: OrderCustomerSchema,
  notes: z.string().trim().max(1000).default(''),
  items: z.array(OrderItemInputSchema).min(1).max(50),
  /** Optional signed quote token from POST /api/v1/store/shipping/rates. */
  shippingQuote: z.string().trim().min(1).max(2000).nullable().optional().default(null)
});

export const ShippingAddressSchema = z.object({
  name: z.string().trim().max(140).default(''),
  addressLine1: z.string().trim().min(1).max(200),
  addressLine2: z.string().trim().max(200).default(''),
  city: z.string().trim().min(1).max(120),
  region: z.string().trim().max(120).default(''),
  postalCode: z.string().trim().min(1).max(40),
  country: z.string().trim().min(1).max(100)
});

export const ShippingRateRequestSchema = z.object({
  address: ShippingAddressSchema,
  items: z.array(OrderItemInputSchema).min(1).max(50)
});

export const FulfillOrderSchema = z.object({
  trackingNumber: z.string().trim().max(120).default('')
});

export const CheckoutCompleteSchema = z.object({
  sessionId: z
    .string()
    .trim()
    .min(5)
    .max(200)
    .regex(/^cs_[A-Za-z0-9_]+$/)
});

export type ProductStatus = z.infer<typeof ProductFieldsSchema>['status'];
export type ProductCreateInput = z.infer<typeof ProductCreateSchema>;
export type ProductUpdateInput = z.infer<typeof ProductUpdateSchema>;
export type ImageUploadInput = z.infer<typeof ImageUploadSchema>;
export type OrderCreateInput = z.infer<typeof OrderCreateSchema>;
export type OrderItemInput = z.infer<typeof OrderItemInputSchema>;
export type OrderCustomerInput = z.infer<typeof OrderCustomerSchema>;
export type ShippingAddressInput = z.infer<typeof ShippingAddressSchema>;
export type ShippingRateRequestInput = z.infer<typeof ShippingRateRequestSchema>;
