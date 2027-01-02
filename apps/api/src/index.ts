import { routeNotFound, internalError } from "./utils/http";
import { handleBodymap } from "./router/bodymap";
import { handleSources } from "./router/sources";
import { handleEvents, handleSummary, handleTrack } from "./router/analytics";
import { handleAdmin } from "./router/admin";
import { handleContact } from "./router/contact";
import { handleThemaEmail, handleThemaSigil } from "./router/themaEmail";
import { handleStore } from "./router/store";
import { applyCors, type WorkerEnv } from "./utils/cors";

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const environment = env?.ENVIRONMENT;
    try {
      if (request.method === "OPTIONS") {
        return applyCors(
          request,
          new Response(null, { status: 204 }),
          environment,
        );
      }

      const url = new URL(request.url);

      let res: Response;

      if (
        request.method === "POST" &&
        url.pathname === "/api/v1/psychopompos"
      ) {
        res = await handleTrack(request, env);
      } else if (
        request.method === "GET" &&
        url.pathname === "/api/v1/psychopompos/events"
      ) {
        res = await handleEvents(url, env);
      } else if (
        request.method === "GET" &&
        url.pathname === "/api/v1/psychopompos/summary"
      ) {
        res = await handleSummary(url, env);
      } else if (
        request.method === "POST" &&
        url.pathname === "/api/v1/contact"
      ) {
        res = await handleContact(request, env);
      } else if (
        request.method === "POST" &&
        url.pathname === "/api/v1/thema/email"
      ) {
        res = await handleThemaEmail(request, env);
      } else if (
        request.method === "GET" &&
        url.pathname.startsWith("/api/v1/thema/sigil/")
      ) {
        res = await handleThemaSigil(url, env);
      } else if (url.pathname.startsWith("/api/v1/admin")) {
        res = await handleAdmin(request, url, env);
      } else if (url.pathname.startsWith("/api/v1/store")) {
        res = await handleStore(request, url, env);
      } else if (request.method === "GET") {
        if (url.pathname === "/api/health") {
          res = Response.json({ ok: true });
        } else if (url.pathname === "/api/v1/sources") {
          res = await handleSources(request);
        } else if (url.pathname.startsWith("/api/v1/bodymap")) {
          res = await handleBodymap(request, url);
        } else {
          res = routeNotFound(url.pathname);
        }
      } else {
        res = routeNotFound(url.pathname);
      }

      return applyCors(request, res, environment);
    } catch (err) {
      const res = internalError(
        err instanceof Error ? { name: err.name, message: err.message } : err,
      );
      return applyCors(request, res, environment);
    }
  },
};
