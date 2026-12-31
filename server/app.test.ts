import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { classStatus, memberCodeProblem, type TimetableResponse } from "../shared/studio.ts";
import { createApp } from "./app.ts";

const postSession = (app: ReturnType<typeof createApp>, body: unknown) =>
  app.request("/api/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

describe("Cedar Studio foundation API", () => {
  it("serves public timetable, filters, and packs without exposing private member names", async () => {
    const app = createApp(":memory:");
    const res = await app.request("/api/timetable");
    expect(res.status).toBe(200);
    const body = (await res.json()) as TimetableResponse;
    expect(body.rooms.map((r) => [r.name, r.capacity])).toEqual([
      ["Sun Room", 10],
      ["Timber Room", 6],
    ]);
    expect(body.packs.map((p) => p.name)).toEqual(["Drop-in", "5-Pack", "10-Pack"]);
    expect(body.classes.length).toBeGreaterThan(0);

    const raw = JSON.stringify(body);
    expect(raw).not.toContain("Nadia Kowalski");
    expect(raw).not.toContain("CEDAR-NK42");

    const filtered = (await (await app.request("/api/timetable?discipline=Mobility&room=timber")).json()) as TimetableResponse;
    expect(filtered.classes.length).toBeGreaterThan(0);
    expect(filtered.classes.every((c) => c.discipline === "Mobility" && c.roomId === "timber")).toBe(true);

    const emptyWeek = (await (await app.request("/api/timetable?week=2025-01-06")).json()) as TimetableResponse;
    expect(emptyWeek.classes).toEqual([]);
  });

  it("persists member sign-in across reload and clears it on sign out", async () => {
    const dir = mkdtempSync(join(tmpdir(), "cedar-test-"));
    const dbFile = join(dir, "cedar.db");
    try {
      const app1 = createApp(dbFile);
      expect(await (await app1.request("/api/session")).json()).toEqual({ member: null });

      const signIn = await postSession(app1, { code: " cedar-nk42 " });
      expect(signIn.status).toBe(201);
      expect(await signIn.json()).toEqual({ member: { code: "CEDAR-NK42", name: "Nadia Kowalski" } });
      const cookie = signIn.headers.get("set-cookie")?.split(";")[0] ?? "";
      expect(cookie).toContain("cedar_session=");

      // Re-open the app on the same SQLite file to verify persistence after a reload/restart.
      const app2 = createApp(dbFile);
      const restored = await app2.request("/api/session", { headers: { cookie } });
      expect(restored.status).toBe(200);
      expect(await restored.json()).toEqual({ member: { code: "CEDAR-NK42", name: "Nadia Kowalski" } });

      const out = await app2.request("/api/session", { method: "DELETE", headers: { cookie } });
      expect(out.status).toBe(200);
      expect(await (await app2.request("/api/session", { headers: { cookie } })).json()).toEqual({ member: null });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("validates member codes and protects manager routes", async () => {
    const app = createApp(":memory:");
    for (const code of ["  ", undefined, "INVALID"]) {
      const res = await postSession(app, { code });
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: expect.stringMatching(/\.$/) });
    }
    expect((await postSession(app, { code: "CEDAR-ZZZZ" })).status).toBe(401);
    expect((await app.request("/api/manager/classes")).status).toBe(403);
    expect((await app.request("/api/nothing")).status).toBe(404);
  });

  it("derives class status tones and validates member codes in shared rules", () => {
    expect(memberCodeProblem("CEDAR-NK42")).toBeNull();
    expect(memberCodeProblem("bad")).toBeTruthy();
    expect(classStatus({ cancelled: true, started: false, booked: 0, capacity: 10, waitlisted: 0 }).tone).toBe("cancel");
    expect(classStatus({ cancelled: false, started: true, booked: 4, capacity: 10, waitlisted: 0 }).action).toBe("Closed");
    expect(classStatus({ cancelled: false, started: false, booked: 6, capacity: 6, waitlisted: 2 }).action).toBe("Join waitlist");
    expect(classStatus({ cancelled: false, started: false, booked: 5, capacity: 6, waitlisted: 0 }).tone).toBe("low");
    expect(classStatus({ cancelled: false, started: false, booked: 4, capacity: 10, waitlisted: 0 }).tone).toBe("open");
  });
});
