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

export const StorySectionSchema = z.object({
  heading: z.string().trim().min(1).max(140),
  paragraphs: z
    .array(z.string().trim().min(1).max(3000))
    .min(1)
    .max(20)
});

export const ProductCreateSchema = z.object({
  slug: SlugSchema,
  name: z.string().trim().min(1).max(140),
  priceCents: z.number().int().min(0).max(100_000_000),
  lead: z.string().trim().max(1500).default(''),
  details: z.array(ProductDetailSchema).max(30).default([]),
  story: z.array(StorySectionSchema).max(30).default([])
});

export const ProductUpdateSchema = ProductCreateSchema.omit({ slug: true });

export const LoginSchema = z.object({
  password: z.string().min(1).max(200)
});

export const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

export const ImageUploadSchema = z.object({
  dataBase64: z.string().min(16).regex(BASE64_RE),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  alt: z.string().trim().max(300).default('')
});

export const MAX_IMAGE_BYTES = 1_200_000;

export type ProductCreateInput = z.infer<typeof ProductCreateSchema>;
export type ProductUpdateInput = z.infer<typeof ProductUpdateSchema>;
export type ImageUploadInput = z.infer<typeof ImageUploadSchema>;
