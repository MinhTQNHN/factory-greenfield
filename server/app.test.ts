import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, it } from "vitest";
import { createApp } from "./app.ts";

it("answers its health check", async () => {
  const server = createServer(createApp("no-such-folder"));
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/health`);
  expect(await res.json()).toEqual({ ok: true });
  server.close();
});
