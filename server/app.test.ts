import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { addDays, classStatus, DISCIPLINES, INSTRUCTORS, localIsoDate, memberCodeProblem, mondayOf, type TimetableClass, type TimetableResponse } from "../shared/studio.ts";
import { createApp } from "./app.ts";
import { SEED_MEMBERS } from "./seed.ts";

const postSession = (app: ReturnType<typeof createApp>, body: unknown) =>
  app.request("/api/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const toMinutes = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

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
    const health = await app.request("/api/health");
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ ok: true });

    for (const code of ["  ", undefined, "INVALID"]) {
      const res = await postSession(app, { code });
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: expect.stringMatching(/\.$/) });
    }
    expect((await postSession(app, { code: "CEDAR-ZZZZ" })).status).toBe(401);
    const mgr = await app.request("/api/manager/classes");
    expect(mgr.status).toBe(403);
    expect(await mgr.json()).toEqual({ error: "Studio Manager access requires a manager code." });
    const missing = await app.request("/api/nothing");
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: "Not found." });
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

describe("CEDR-4 seeding, invariants, availability rules, filtering, and privacy", () => {
  it("seeds exact studio entities on first run and stays idempotent across restarts (AC-1.1, AC-1.4)", () => {
    const dir = mkdtempSync(join(tmpdir(), "cedar-seed-"));
    const dbFile = join(dir, "cedar.db");
    try {
      createApp(dbFile);
      const inspect = () => {
        const db = new DatabaseSync(dbFile);
        const counts = {
          rooms: (db.prepare("SELECT COUNT(*) as n FROM rooms").get() as { n: number }).n,
          instructors: (db.prepare("SELECT COUNT(*) as n FROM instructors").get() as { n: number }).n,
          members: (db.prepare("SELECT COUNT(*) as n FROM members").get() as { n: number }).n,
          packs: (db.prepare("SELECT COUNT(*) as n FROM packs").get() as { n: number }).n,
          classes: (db.prepare("SELECT COUNT(*) as n FROM classes").get() as { n: number }).n,
        };
        const rooms = db.prepare("SELECT name, capacity FROM rooms ORDER BY capacity DESC").all();
        const instructors = db.prepare("SELECT name FROM instructors ORDER BY name").all() as { name: string }[];
        const packs = db.prepare("SELECT name, classes, valid_days as validDays, price FROM packs ORDER BY classes").all();
        const starterMembers = db.prepare("SELECT code, name FROM members WHERE code IN ('CEDAR-NK42', 'CEDAR-DB18', 'CEDAR-PR09') ORDER BY code").all();
        db.close();
        return { counts, rooms, instructors, packs, starterMembers };
      };

      const first = inspect();
      expect(first.counts.rooms).toBe(2);
      expect(first.counts.instructors).toBe(4);
      expect(first.counts.members).toBe(80);
      expect(first.counts.packs).toBe(3);
      expect(first.counts.classes).toBeGreaterThan(20);
      expect(first.rooms).toEqual([{ name: "Sun Room", capacity: 10 }, { name: "Timber Room", capacity: 6 }]);
      expect(first.instructors.map((i) => i.name).sort()).toEqual(INSTRUCTORS.map((i) => i.name).sort());
      expect(first.packs).toEqual([
        { name: "Drop-in", classes: 1, validDays: 14, price: 28 },
        { name: "5-Pack", classes: 5, validDays: 45, price: 125 },
        { name: "10-Pack", classes: 10, validDays: 90, price: 220 },
      ]);
      expect(first.starterMembers).toEqual([
        { code: "CEDAR-DB18", name: "Devon Brooks" },
        { code: "CEDAR-NK42", name: "Nadia Kowalski" },
        { code: "CEDAR-PR09", name: "Priya Ramanathan" },
      ]);

      // Restart second time pointing at the exact same database file
      createApp(dbFile);
      const second = inspect();
      expect(second.counts).toEqual(first.counts);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("covers all required weeks, disciplines, rooms, states, and schedule invariants (AC-1.2, AC-1.3, AC-5.1)", async () => {
    const app = createApp(":memory:");
    const current = (await (await app.request("/api/timetable")).json()) as TimetableResponse;
    const prev = (await (await app.request(`/api/timetable?week=${addDays(current.weekStart, -7)}`)).json()) as TimetableResponse;
    const next = (await (await app.request(`/api/timetable?week=${addDays(current.weekStart, 7)}`)).json()) as TimetableResponse;

    // Both current and upcoming weeks have all 3 disciplines in both rooms
    for (const wk of [current, next]) {
      for (const d of DISCIPLINES) {
        expect(wk.classes.some((c) => c.discipline === d)).toBe(true);
      }
      expect(wk.classes.some((c) => c.roomId === "sun")).toBe(true);
      expect(wk.classes.some((c) => c.roomId === "timber")).toBe(true);
    }

    const all: TimetableClass[] = [...prev.classes, ...current.classes, ...next.classes];
    expect(all.some((c) => !c.cancelled && !c.started && c.capacity - c.booked >= 3)).toBe(true);
    expect(all.some((c) => !c.cancelled && !c.started && c.capacity - c.booked >= 1 && c.capacity - c.booked <= 2)).toBe(true);
    expect(all.some((c) => !c.cancelled && !c.started && c.booked === c.capacity && c.waitlisted > 0)).toBe(true);
    expect(all.some((c) => c.cancelled)).toBe(true);
    expect(all.some((c) => c.started && !c.cancelled)).toBe(true);

    // Capacity, waitlist, and zero room/instructor overlap invariants
    for (const cls of all) {
      expect(cls.booked).toBeGreaterThanOrEqual(0);
      expect(cls.booked).toBeLessThanOrEqual(cls.capacity);
      if (cls.waitlisted > 0) expect(cls.booked).toBe(cls.capacity);
    }
    const active = all.filter((c) => !c.cancelled);
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i]!;
        const b = active[j]!;
        if (a.date !== b.date) continue;
        const aStart = toMinutes(a.startTime), aEnd = aStart + a.durationMin;
        const bStart = toMinutes(b.startTime), bEnd = bStart + b.durationMin;
        if (aStart < bEnd && bStart < aEnd) {
          expect(a.roomId).not.toBe(b.roomId);
          expect(a.instructor).not.toBe(b.instructor);
        }
      }
    }

    // Privacy check across all 3 weeks: zero of 80 regular member names or CEDAR- codes
    expect(SEED_MEMBERS).toHaveLength(80);
    const raw = JSON.stringify([prev, current, next]);
    expect(raw).not.toMatch(/CEDAR-[A-Z0-9]+/);
    for (const m of SEED_MEMBERS) {
      expect(raw).not.toContain(m.name);
      expect(raw).not.toContain(m.code);
    }
    const publicInstructors = new Set(INSTRUCTORS.map((i) => i.name));
    expect(all.every((c) => publicInstructors.has(c.instructor))).toBe(true);
  });

  it("enforces exact availability labels and precedence order (AC-3)", () => {
    expect(classStatus({ cancelled: false, started: false, booked: 4, capacity: 10, waitlisted: 0 })).toMatchObject({ tone: "open", label: "6 spots left" });
    expect(classStatus({ cancelled: false, started: false, booked: 8, capacity: 10, waitlisted: 0 })).toMatchObject({ tone: "low", label: "2 spots left" });
    expect(classStatus({ cancelled: false, started: false, booked: 5, capacity: 6, waitlisted: 0 })).toMatchObject({ tone: "low", label: "1 spot left" });
    expect(classStatus({ cancelled: false, started: false, booked: 6, capacity: 6, waitlisted: 2 })).toMatchObject({ tone: "wait", label: "Full — Waitlist open" });
    expect(classStatus({ cancelled: false, started: true, booked: 4, capacity: 10, waitlisted: 0 })).toMatchObject({ tone: "wait", label: "Closed" });
    expect(classStatus({ cancelled: true, started: false, booked: 4, capacity: 10, waitlisted: 0 })).toMatchObject({ tone: "cancel", label: "Cancelled" });
    expect(classStatus({ cancelled: true, started: true, booked: 10, capacity: 10, waitlisted: 2 })).toMatchObject({ tone: "cancel", label: "Cancelled" });
  });

  it("filters by day, discipline, and room together and handles malformed week safely (AC-4)", async () => {
    const app = createApp(":memory:");
    const base = mondayOf(localIsoDate());
    const wed = addDays(base, 2);

    const wedOnly = (await (await app.request(`/api/timetable?week=${base}&day=${wed}`)).json()) as TimetableResponse;
    expect(wedOnly.classes.length).toBeGreaterThan(0);
    expect(wedOnly.classes.every((c) => c.date === wed)).toBe(true);

    const combined = (await (await app.request(`/api/timetable?week=${base}&day=${wed}&discipline=Pilates&room=sun`)).json()) as TimetableResponse;
    expect(combined.classes.length).toBeGreaterThan(0);
    expect(combined.classes.every((c) => c.date === wed && c.discipline === "Pilates" && c.roomId === "sun")).toBe(true);

    const sun = addDays(base, 6);
    const noMatch = (await (await app.request(`/api/timetable?week=${base}&day=${sun}&discipline=Pilates`)).json()) as TimetableResponse;
    expect(noMatch.classes).toEqual([]);

    const malformed = (await (await app.request("/api/timetable?week=not-a-date")).json()) as TimetableResponse;
    expect(malformed.weekStart).toBe(base);
    expect(malformed.classes.length).toBeGreaterThan(0);
  });
});
