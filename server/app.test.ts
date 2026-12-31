import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { timetableFilterProblem, type StudioOverview, type TimetableResponse } from "../shared/studio.ts";
import { createApp } from "./app.ts";
import type { StudioState } from "./store.ts";

const tempDirs: string[] = [];
function tempStorePath() {
  const dir = mkdtempSync(join(tmpdir(), "cedar-test-"));
  tempDirs.push(dir);
  return join(dir, "studio.json");
}
afterEach(() => {
  while (tempDirs.length) rmSync(tempDirs.pop()!, { recursive: true, force: true });
});

describe("Cedar Studio public timetable API", () => {
  it("returns studio overview with rooms, pass packs, and a 2-week calendar", async () => {
    const app = createApp({ dataPath: tempStorePath(), now: new Date("2026-01-04T16:00:00Z") });
    expect((await app.request("/api/health")).status).toBe(200);

    const res = await app.request("/api/studio");
    expect(res.status).toBe(200);
    const overview = (await res.json()) as StudioOverview;
    expect(overview.name).toBe("Cedar Studio");
    expect(overview.instructorCount).toBe(4);
    expect(overview.rooms.map((r) => [r.name, r.capacity])).toEqual([["Sun Room", 10], ["Timber Room", 6]]);
    expect(overview.passPacks.map((p) => [p.name, p.credits, p.validityDays, p.priceDollars])).toEqual([
      ["Drop-in", 1, 14, 28],
      ["5-Pack", 5, 45, 125],
      ["10-Pack", 10, 90, 220],
    ]);
    expect(overview.days).toHaveLength(14);
    expect(overview.days.filter((d) => d.week === 0)).toHaveLength(7);
    expect(overview.days.filter((d) => d.week === 1)).toHaveLength(7);
  });

  it("filters live timetable by date, practice, and room, and provides empty-state alternatives", async () => {
    const app = createApp({ dataPath: tempStorePath(), now: new Date("2026-01-04T16:00:00Z") });
    const day0 = (await (await app.request("/api/timetable")).json()) as TimetableResponse;
    expect(day0.classes).toHaveLength(5);
    expect(day0.classes.some((c) => c.spotsLeft > 2)).toBe(true);
    expect(day0.classes.some((c) => c.spotsLeft > 0 && c.spotsLeft <= 2)).toBe(true);
    expect(day0.classes.some((c) => c.spotsLeft === 0 && c.waitlistCount > 0)).toBe(true);
    for (const c of day0.classes) {
      expect(c.bookedCount).toBeLessThanOrEqual(c.capacity);
      expect(c.bookedCount + c.spotsLeft).toBe(c.capacity);
    }

    const yogaSun = (await (await app.request("/api/timetable?practice=Yoga&room=sun")).json()) as TimetableResponse;
    expect(yogaSun.classes.length).toBeGreaterThan(0);
    expect(yogaSun.classes.every((c) => c.practice === "Yoga" && c.roomId === "sun")).toBe(true);

    const empty = (await (await app.request("/api/timetable?practice=Mobility&room=sun")).json()) as TimetableResponse;
    expect(empty.classes).toHaveLength(0);
    expect(empty.dayTotalCount).toBe(5);
    expect(empty.alternatives.length).toBeGreaterThan(0);
    expect(empty.alternatives.every((c) => c.practice === "Mobility" && c.roomId === "timber")).toBe(true);
  });

  it("never exposes private member data, codes, pass balances, or manager credentials publicly", async () => {
    const dataPath = tempStorePath();
    const app = createApp({ dataPath, now: new Date("2026-01-04T16:00:00Z") });
    const studioText = await (await app.request("/api/studio")).text();
    const overview = JSON.parse(studioText) as StudioOverview;
    const payloads = [studioText];
    for (const d of overview.days) {
      payloads.push(await (await app.request(`/api/timetable?date=${d.date}`)).text());
    }
    const combined = payloads.join("\n");
    for (const secret of ["Maya Chen", "Owen Brooks", "Priya Nair", "Leo Sato", "Clara Lin", "CEDAR-104", "CEDAR-101", "Claire Bennett", "CEDAR-MGR", "bookedMemberIds", "waitlistMemberIds", "passcode"]) {
      expect(combined).not.toContain(secret);
    }
  });

  it("persists local studio data on disk and reloads it on restart", async () => {
    const dataPath = tempStorePath();
    const first = createApp({ dataPath, now: new Date("2026-01-04T16:00:00Z") });
    const initial = (await (await first.request("/api/timetable")).json()) as TimetableResponse;
    expect(initial.classes[0]!.bookedCount).toBe(6);

    const stored = JSON.parse(readFileSync(dataPath, "utf8")) as StudioState;
    expect(stored.members).toHaveLength(12);
    expect(stored.manager.passcode).toBeTruthy();
    stored.classes[0]!.bookedMemberIds.push("m-7");
    writeFileSync(dataPath, JSON.stringify(stored, null, 2));

    const reloaded = createApp({ dataPath, now: new Date("2026-01-04T16:00:00Z") });
    const after = (await (await reloaded.request("/api/timetable")).json()) as TimetableResponse;
    expect(after.classes[0]!.bookedCount).toBe(7);
    expect(after.classes[0]!.spotsLeft).toBe(3);
  });

  it("validates timetable filters and enforces manager role denial", async () => {
    const app = createApp({ dataPath: tempStorePath(), now: new Date("2026-01-04T16:00:00Z") });
    expect(timetableFilterProblem({ date: "2026-01-04", practice: "Yoga", room: "sun" })).toBeNull();
    for (const url of ["/api/timetable?date=bad", "/api/timetable?practice=CrossFit", "/api/timetable?room=basement"]) {
      const res = await app.request(url);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: expect.stringMatching(/\.$/) });
    }
    const denied = await app.request("/api/manager/schedule");
    expect(denied.status).toBe(403);
    expect(await denied.json()).toEqual({ error: expect.stringMatching(/\.$/) });
    expect((await app.request("/api/unknown")).status).toBe(404);
  });
});
