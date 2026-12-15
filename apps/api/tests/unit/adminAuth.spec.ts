import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  passwordMatches,
  emailMatches,
  createAdminToken,
  verifyAdminToken,
  isAdminRequest
} from '../../src/utils/adminAuth';
import { ProductCreateSchema, ImageUploadSchema } from '../../src/schema/store.zod';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('adminAuth', () => {
  it('matches passwords', async () => {
    expect(await passwordMatches('secret', 'secret')).toBe(true);
    expect(await passwordMatches('nope', 'secret')).toBe(false);
  });

  it('matches emails case-insensitively', async () => {
    expect(await emailMatches('Admin@Example.com', ' admin@example.com ')).toBe(true);
    expect(await emailMatches('other@example.com', 'admin@example.com')).toBe(false);
  });

  it('creates and verifies signed tokens', async () => {
    const env = { ADMIN_PASSWORD: 'pw', ADMIN_SESSION_SECRET: 'session-secret' };
    const issued = await createAdminToken(env);
    expect(issued).not.toBeNull();
    expect(await verifyAdminToken(issued!.token, env)).toBe(true);
    expect(await verifyAdminToken(issued!.token, { ADMIN_PASSWORD: 'other' })).toBe(false);
    expect(await verifyAdminToken('bad.token', env)).toBe(false);
    expect(await verifyAdminToken(issued!.token.replace(/.$/, 'x'), env)).toBe(false);
  });

  it('returns null when no secret is configured', async () => {
    expect(await createAdminToken({})).toBeNull();
  });

  it('rejects expired tokens', async () => {
    const env = { ADMIN_PASSWORD: 'pw' };
    const now = Date.now();
    const spy = vi.spyOn(Date, 'now').mockReturnValue(now);
    const issued = (await createAdminToken(env))!;
    expect(await verifyAdminToken(issued.token, env)).toBe(true);
    spy.mockReturnValue(now + 13 * 60 * 60 * 1000);
    expect(await verifyAdminToken(issued.token, env)).toBe(false);
  });

  it('checks the Authorization bearer header', async () => {
    const env = { ADMIN_PASSWORD: 'pw' };
    const issued = (await createAdminToken(env))!;
    const withToken = new Request('http://x/api/v1/admin/products', {
      headers: { Authorization: `Bearer ${issued.token}` }
    });
    expect(await isAdminRequest(withToken, env)).toBe(true);
    expect(await isAdminRequest(new Request('http://x/'), env)).toBe(false);
    expect(
      await isAdminRequest(
        new Request('http://x/', { headers: { Authorization: 'Bearer nope' } }),
        env
      )
    ).toBe(false);
  });
});

describe('store schemas', () => {
  const base = {
    slug: 'black-tee',
    name: 'Black Tee',
    priceCents: 5000,
    lead: 'A tee',
    details: [{ label: 'Color', value: 'Black' }],
    story: [{ heading: 'About', paragraphs: ['Hello'] }]
  };

  it('accepts a valid product and rejects bad slugs/prices', () => {
    const parsed = ProductCreateSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.salePriceCents).toBeNull();
    expect(ProductCreateSchema.safeParse({ ...base, slug: 'Bad Slug' }).success).toBe(false);
    expect(ProductCreateSchema.safeParse({ ...base, priceCents: -1 }).success).toBe(false);
    expect(ProductCreateSchema.safeParse({ ...base, priceCents: 12.5 }).success).toBe(false);
    expect(
      ProductCreateSchema.safeParse({ ...base, story: [{ heading: 'About', paragraphs: [] }] })
        .success
    ).toBe(false);
  });

  it('validates sale prices against the original price', () => {
    expect(ProductCreateSchema.safeParse({ ...base, salePriceCents: 4000 }).success).toBe(true);
    expect(ProductCreateSchema.safeParse({ ...base, salePriceCents: 0 }).success).toBe(true);
    expect(ProductCreateSchema.safeParse({ ...base, salePriceCents: 5000 }).success).toBe(false);
    expect(ProductCreateSchema.safeParse({ ...base, salePriceCents: 6000 }).success).toBe(false);
    expect(ProductCreateSchema.safeParse({ ...base, salePriceCents: -1 }).success).toBe(false);
  });

  it('validates size variants and stock', () => {
    const parsed = ProductCreateSchema.safeParse(base);
    expect(parsed.success && parsed.data.variants).toEqual([]);
    expect(
      ProductCreateSchema.safeParse({
        ...base,
        variants: [
          { label: 'Medium', stock: 5 },
          { label: 'Large', stock: 0 }
        ]
      }).success
    ).toBe(true);
    expect(
      ProductCreateSchema.safeParse({ ...base, variants: [{ label: 'Medium', stock: -1 }] })
        .success
    ).toBe(false);
    expect(
      ProductCreateSchema.safeParse({
        ...base,
        variants: [
          { label: 'Medium', stock: 1 },
          { label: 'medium', stock: 2 }
        ]
      }).success
    ).toBe(false);
    expect(
      ProductCreateSchema.safeParse({ ...base, variants: [{ label: '', stock: 1 }] }).success
    ).toBe(false);
  });

  it('validates image uploads', () => {
    const ok = ImageUploadSchema.safeParse({
      dataBase64: 'aGVsbG8gd29ybGQh',
      contentType: 'image/jpeg',
      alt: 'Photo'
    });
    expect(ok.success).toBe(true);
    expect(
      ImageUploadSchema.safeParse({
        dataBase64: 'aGVsbG8gd29ybGQh',
        contentType: 'image/gif'
      }).success
    ).toBe(false);
  });
});
