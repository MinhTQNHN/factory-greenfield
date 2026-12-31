/** A response that is not a success, with what the server said about it. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Calls the API. Throws ApiError when the server answers with a failure, TypeError when it cannot be reached. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: init.method ?? "GET",
    ...(init.body !== undefined && { headers: { "content-type": "application/json" }, body: JSON.stringify(init.body) }),
  });
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) return body as T;
  const message = body && typeof body === "object" && "error" in body && typeof body.error === "string" ? body.error : "";
  throw new ApiError(response.status, message);
}
