import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { nameProblem, type Item } from "../shared/item.ts";

/** Items live in memory until the first feature that needs a database (docs/adr). */
export function createApp(items: Item[] = []) {
  const app = new Hono();

  app.get("/api/health", (c) => c.json({ ok: true }));
  app.get("/api/items", (c) => c.json(items));
  app.post("/api/items", async (c) => {
    const body = await c.req.json<{ name?: unknown }>().catch(() => null);
    const problem = nameProblem(body?.name);
    if (problem) return c.json({ error: problem }, 400);
    const item: Item = { id: randomUUID(), name: String(body?.name).trim(), createdAt: new Date().toISOString() };
    items.unshift(item);
    return c.json(item, 201);
  });
  app.all("/api/*", (c) => c.json({ error: "Not found" }, 404));

  return app;
}
