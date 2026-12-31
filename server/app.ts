import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Hono } from "hono";
import { addDays, isValidIsoDate, localIsoDate, memberCodeProblem, mondayOf, normalizeMemberCode, ROOMS, type MemberSummary, type PackOption, type Room, type TimetableClass } from "../shared/studio.ts";
import { seedDatabase } from "./seed.ts";

const COOKIE = "cedar_session";

function openDb(dbPath = process.env.CEDAR_DB_PATH ?? "data/cedar.db") {
  if (dbPath !== ":memory:") mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL, note TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS instructors (id TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS packs (id TEXT PRIMARY KEY, name TEXT NOT NULL, classes INTEGER NOT NULL, valid_days INTEGER NOT NULL, price INTEGER NOT NULL, detail TEXT NOT NULL, featured INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS members (code TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, member_code TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS classes (id TEXT PRIMARY KEY, date TEXT NOT NULL, start_time TEXT NOT NULL, duration_min INTEGER NOT NULL, title TEXT NOT NULL, discipline TEXT NOT NULL, instructor TEXT NOT NULL, room_id TEXT NOT NULL, booked INTEGER NOT NULL, waitlisted INTEGER NOT NULL, cancelled INTEGER NOT NULL);
  `);
  seedDatabase(db);
  return db;
}

const sessionToken = (hdr: string | undefined) => { const m = hdr?.match(/(?:^|;\s*)cedar_session=([^;]+)/); return m?.[1] ? decodeURIComponent(m[1]) : null; };

export function createApp(dbPath?: string) {
  const db = openDb(dbPath), app = new Hono();
  app.get("/api/health", (c) => c.json({ ok: true }));
  app.get("/api/timetable", (c) => {
    const q = c.req.query(), now = new Date(), today = localIsoDate(now), nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const dayFilter = isValidIsoDate(q.day) ? q.day : undefined;
    const anchor = isValidIsoDate(q.week) ? q.week : (dayFilter ?? today);
    const weekStart = mondayOf(anchor), weekEnd = addDays(weekStart, 6);
    const conds = ["date >= ?", "date <= ?"], args = [weekStart, weekEnd];
    if (dayFilter) { conds.push("date = ?"); args.push(dayFilter); }
    if (q.discipline) { conds.push("discipline = ?"); args.push(q.discipline); }
    if (q.room) { conds.push("room_id = ?"); args.push(q.room); }
    const rooms = db.prepare("SELECT id, name, capacity, note FROM rooms ORDER BY capacity DESC, name").all() as unknown as Room[];
    const roomById = new Map(rooms.map((r) => [r.id, r]));
    const packRows = db.prepare("SELECT id, name, classes, valid_days as validDays, price, detail, featured FROM packs ORDER BY classes").all() as Record<string, unknown>[];
    const packs = packRows.map((p) => ({ ...p, featured: Boolean(p.featured) })) as PackOption[];
    const rows = db.prepare(`SELECT id, date, start_time as startTime, duration_min as durationMin, title, discipline, instructor, room_id as roomId, booked, waitlisted, cancelled FROM classes WHERE ${conds.join(" AND ")} ORDER BY date, start_time`).all(...args) as Record<string, unknown>[];
    const classes = rows.map((r) => { const rm = roomById.get(String(r.roomId)) ?? ROOMS[0]!; return { ...r, roomName: rm.name, capacity: rm.capacity, cancelled: Boolean(r.cancelled), started: String(r.date) < today || (String(r.date) === today && String(r.startTime) <= nowTime) }; }) as TimetableClass[];
    return c.json({ weekStart, weekEnd, today, rooms, classes, packs });
  });
  app.get("/api/session", (c) => { const t = sessionToken(c.req.header("cookie")); return c.json({ member: t ? ((db.prepare("SELECT m.code, m.name FROM sessions s JOIN members m ON m.code = s.member_code WHERE s.token = ?").get(t) as MemberSummary | undefined) ?? null) : null }); });
  app.post("/api/session", async (c) => {
    const body = await c.req.json<{ code?: unknown }>().catch(() => null), problem = memberCodeProblem(body?.code);
    if (problem) return c.json({ error: problem }, 400);
    const member = (db.prepare("SELECT code, name FROM members WHERE code = ?").get(normalizeMemberCode(body?.code)) as MemberSummary | undefined) ?? null;
    if (!member) return c.json({ error: "We could not find that member code." }, 401);
    const token = randomUUID(); db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(token, member.code, new Date().toISOString());
    c.header("Set-Cookie", `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax`);
    return c.json({ member }, 201);
  });
  app.delete("/api/session", (c) => { const t = sessionToken(c.req.header("cookie")); if (t) db.prepare("DELETE FROM sessions WHERE token = ?").run(t); c.header("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`); return c.json({ member: null }); });
  app.all("/api/manager/*", (c) => c.json({ error: "Studio Manager access requires a manager code." }, 403));
  app.all("/api/*", (c) => c.json({ error: "Not found." }, 404));
  return app;
}
