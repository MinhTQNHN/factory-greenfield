import { describe, expect, it } from "vitest";
import { createApp } from "./app.ts";

const add = (app: ReturnType<typeof createApp>, body: unknown) =>
  app.request("/api/items", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

describe("items", () => {
  it("adds an item and lists the newest first", async () => {
    const app = createApp();
    expect((await add(app, { name: " First " })).status).toBe(201);
    await add(app, { name: "Second" });
    const items = (await (await app.request("/api/items")).json()) as { name: string }[];
    expect(items.map((i) => i.name)).toEqual(["Second", "First"]);
  });

  it("says what is wrong with a name", async () => {
    const app = createApp();
    for (const name of ["  ", undefined, "x".repeat(201)]) {
      const response = await add(app, { name });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: expect.stringMatching(/\.$/) });
    }
    expect((await app.request("/api/nothing")).status).toBe(404);
  });
});
