/** The API, plus the built web app when there is one. */
import { readFile } from "node:fs/promises";
import type { RequestListener, ServerResponse } from "node:http";
import { extname, join, normalize } from "node:path";

const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

const json = (res: ServerResponse, status: number, body: unknown) =>
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));

export function createApp(webDir: string): RequestListener {
  return async (req, res) => {
    const { pathname } = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "GET" && pathname === "/api/health") return void json(res, 200, { ok: true });
    if (req.method !== "GET" || pathname.startsWith("/api/")) return void json(res, 404, { error: "Not found." });
    const file = normalize(pathname === "/" ? "/index.html" : pathname);
    const body = await readFile(join(webDir, file)).catch(() => null);
    if (!body) return void json(res, 404, { error: "Not found." });
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  };
}
