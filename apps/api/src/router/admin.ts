import { segments } from "../utils/path";
import {
  json,
  invalidParam,
  routeNotFound,
  notFoundEntity,
} from "../utils/http";
import { apiError } from "../utils/errors";
import {
  isAdminRequest,
  createAdminToken,
  passwordMatches,
  emailMatches,
} from "../utils/adminAuth";
import {
  LoginSchema,
  ProductCreateSchema,
  ProductUpdateSchema,
  ImageUploadSchema,
  FulfillOrderSchema,
  MAX_IMAGE_BYTES,
} from "../schema/store.zod";
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage,
  deleteImage,
  setDefaultImage,
  duplicateProduct,
  listProductStats,
  type ProductJson,
} from "../store/products";
import { stripeConfigured } from "../store/stripe";
import { listOrders, fulfillOrder } from "../store/orders";
import { triggerWebDeploy } from "../store/webDeploy";
import type { WorkerEnv } from "../utils/cors";

function serviceUnavailable(message = "Admin is not configured"): Response {
  return json(apiError("service_unavailable", message), 503);
}

async function parseJsonBody(request: Request): Promise<unknown | Response> {
  try {
    return await request.json();
  } catch {
    return invalidParam("body", null, ["valid JSON"]);
  }
}

function withAdminMeta(product: ProductJson, env: WorkerEnv) {
  const stripeSyncStatus =
    product.status !== "active"
      ? "inactive"
      : stripeConfigured(env)
        ? "dynamic"
        : "not_configured";
  return { ...product, stripeSyncStatus };
}

function base64ByteLength(b64: string): number {
  const padding = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - padding;
}

/** Admin auth + product management. All routes except /login require a bearer token. */
export async function handleAdmin(
  request: Request,
  url: URL,
  env: WorkerEnv,
): Promise<Response> {
  const seg = segments(url.pathname);
  if (seg[0] !== "api" || seg[1] !== "v1" || seg[2] !== "admin") {
    return routeNotFound(url.pathname);
  }

  if (request.method === "POST" && seg[3] === "login" && seg.length === 4) {
    if (!env.ADMIN_PASSWORD || !env.ADMIN_EMAIL) {
      return serviceUnavailable("Admin login is not configured");
    }
    const body = await parseJsonBody(request);
    if (body instanceof Response) return body;
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = issue?.path[0] === "email" ? "email" : "password";
      return invalidParam(field, null, [
        field === "email" ? "valid email" : "non-empty password",
      ]);
    }
    const [emailOk, passwordOk] = await Promise.all([
      emailMatches(parsed.data.email, env.ADMIN_EMAIL),
      passwordMatches(parsed.data.password, env.ADMIN_PASSWORD),
    ]);
    if (!emailOk || !passwordOk) {
      return json(apiError("unauthorized", "Invalid email or password"), 401);
    }
    const token = await createAdminToken(env);
    if (!token) return serviceUnavailable("Admin login is not configured");
    return json(token);
  }

  if (!(await isAdminRequest(request, env))) {
    return json(apiError("unauthorized", "Unauthorized"), 401);
  }

  const db = env.ANALYTICS_DB;
  if (!db) return serviceUnavailable("Store storage is not configured");

  if (seg[3] === "orders" && seg.length === 4 && request.method === "GET") {
    return json({ orders: await listOrders(db, 500) });
  }
  if (
    seg[3] === "orders" &&
    seg.length === 6 &&
    seg[5] === "fulfill" &&
    request.method === "POST"
  ) {
    const orderId = decodeURIComponent(seg[4]);
    const body = await parseJsonBody(request);
    if (body instanceof Response) return body;
    const parsed = FulfillOrderSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return invalidParam(
        issue?.path.join(".") || "body",
        issue?.message ?? "invalid payload",
      );
    }
    const result = await fulfillOrder(db, orderId, parsed.data.trackingNumber);
    if (!result.ok) {
      return json(
        apiError(
          result.status === 404 ? "not_found" : "conflict",
          result.message,
        ),
        result.status,
      );
    }
    return json(result.order);
  }

  if (
    seg[3] === "product-stats" &&
    seg.length === 4 &&
    request.method === "GET"
  ) {
    return json({ stats: await listProductStats(db) });
  }

  if (
    seg[3] === "chart-records" &&
    seg.length === 4 &&
    request.method === "GET"
  ) {
    const rows = await db
      .prepare(
        "SELECT id, ts, email, chart_type, chart_summary, birth_date, birth_time, birth_place, birth_lat, birth_lon, birth_tz FROM events WHERE chart_type IS NOT NULL ORDER BY id DESC LIMIT 500",
      )
      .all();
    return json({ charts: rows.results ?? [] });
  }

  if (seg[3] === "products") {
    if (seg.length === 4) {
      if (request.method === "GET") {
        const products = await listProducts(db, { includeInactive: true });
        return json({
          products: products.map((product) => withAdminMeta(product, env)),
          stripeConfigured: stripeConfigured(env),
        });
      }
      if (request.method === "POST") {
        const body = await parseJsonBody(request);
        if (body instanceof Response) return body;
        const parsed = ProductCreateSchema.safeParse(body);
        if (!parsed.success) {
          const issue = parsed.error.issues[0];
          return invalidParam(
            issue?.path.join(".") || "body",
            issue?.message ?? "invalid payload",
          );
        }
        const created = await createProduct(db, parsed.data);
        if (!created) {
          return json(
            apiError("conflict", "A product with that slug already exists", {
              param: "slug",
              value: parsed.data.slug,
            }),
            409,
          );
        }
        await triggerWebDeploy(env, "product created");
        return json(withAdminMeta(created, env), 201);
      }
    }

    if (seg.length === 5) {
      const slug = decodeURIComponent(seg[4]);
      if (request.method === "GET") {
        const product = await getProduct(db, slug);
        if (!product) return notFoundEntity(slug, "product");
        return json(withAdminMeta(product, env));
      }
      if (request.method === "PUT") {
        const body = await parseJsonBody(request);
        if (body instanceof Response) return body;
        const parsed = ProductUpdateSchema.safeParse(body);
        if (!parsed.success) {
          const issue = parsed.error.issues[0];
          return invalidParam(
            issue?.path.join(".") || "body",
            issue?.message ?? "invalid payload",
          );
        }
        const updated = await updateProduct(db, slug, parsed.data);
        if (!updated) return notFoundEntity(slug, "product");
        await triggerWebDeploy(env, "product updated");
        return json(withAdminMeta(updated, env));
      }
      if (request.method === "DELETE") {
        const ok = await deleteProduct(db, slug);
        if (!ok) return notFoundEntity(slug, "product");
        await triggerWebDeploy(env, "product deleted");
        return json({ ok: true });
      }
    }

    if (
      seg.length === 6 &&
      seg[5] === "duplicate" &&
      request.method === "POST"
    ) {
      const slug = decodeURIComponent(seg[4]);
      const copy = await duplicateProduct(db, slug);
      if (!copy) return notFoundEntity(slug, "product");
      return json(withAdminMeta(copy, env), 201);
    }

    if (
      seg.length === 8 &&
      seg[5] === "images" &&
      seg[7] === "default" &&
      request.method === "POST"
    ) {
      const slug = decodeURIComponent(seg[4]);
      const imageId = decodeURIComponent(seg[6]);
      const product = await getProduct(db, slug);
      if (!product) return notFoundEntity(slug, "product");
      if (!product.images.some((image) => image.id === imageId)) {
        return notFoundEntity(imageId, "image");
      }
      await setDefaultImage(db, slug, imageId);
      const updated = await getProduct(db, slug);
      await triggerWebDeploy(env, "product default image changed");
      return json(updated ? withAdminMeta(updated, env) : updated);
    }

    if (seg.length === 6 && seg[5] === "images" && request.method === "POST") {
      const slug = decodeURIComponent(seg[4]);
      const body = await parseJsonBody(request);
      if (body instanceof Response) return body;
      const parsed = ImageUploadSchema.safeParse(body);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        return invalidParam(
          issue?.path.join(".") || "body",
          issue?.message ?? "invalid payload",
        );
      }
      if (base64ByteLength(parsed.data.dataBase64) > MAX_IMAGE_BYTES) {
        return invalidParam("dataBase64", null, [
          `max ${MAX_IMAGE_BYTES} bytes`,
        ]);
      }
      const image = await addProductImage(db, slug, {
        id: crypto.randomUUID(),
        alt: parsed.data.alt,
        contentType: parsed.data.contentType,
        dataBase64: parsed.data.dataBase64,
      });
      if (!image) return notFoundEntity(slug, "product");
      await triggerWebDeploy(env, "product image uploaded");
      return json(image, 201);
    }
  }

  if (seg[3] === "images" && seg.length === 5 && request.method === "DELETE") {
    const id = decodeURIComponent(seg[4]);
    const ok = await deleteImage(db, id);
    if (!ok) return notFoundEntity(id, "image");
    await triggerWebDeploy(env, "product image deleted");
    return json({ ok: true });
  }

  return routeNotFound(url.pathname);
}
