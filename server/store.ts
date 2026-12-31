import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { DayInfo, PassPack, Practice, PracticeFilter, PublicClass, RoomFilter, RoomId, RoomInfo, StudioOverview, TimetableResponse } from "../shared/studio.ts";

interface ClassSession { id: string; title: string; practice: Practice; level: string; date: string; startTime: string; endTime: string; durationMin: number; instructorId: string; roomId: RoomId; status: "scheduled" | "cancelled"; bookedMemberIds: string[]; waitlistMemberIds: string[] }
interface Member { id: string; code: string; name: string; passes: { id: string; packId: string; creditsLeft: number; grantedOn: string; expiresOn: string; freeze?: { startDate: string; endDate: string; status: "pending" | "active" } }[]; creditHistory: { at: string; delta: number; note: string }[] }
export interface StudioState { anchorDate: string; rooms: RoomInfo[]; instructors: { id: string; name: string }[]; passPacks: PassPack[]; classes: ClassSession[]; members: Member[]; manager: { id: string; name: string; passcode: string } }

const TZ = "America/Los_Angeles";
const ROOMS: RoomInfo[] = [
  { id: "sun", name: "Sun Room", capacity: 10, description: "East-facing corner studio with natural morning light, sprung cedar flooring, and room for Mat Pilates and Vinyasa Flow." },
  { id: "timber", name: "Timber Room", capacity: 6, description: "Quiet cedar-walled alcove designed for small-group Mobility, restorative evenings, and focused form coaching." },
];
const INSTRUCTORS = [{ id: "hannah", name: "Hannah Lind" }, { id: "devon", name: "Devon Park" }, { id: "tessa", name: "Tessa Alvarez" }, { id: "nadia", name: "Nadia Okafor" }];
const PASS_PACKS: PassPack[] = [
  { id: "drop-in", name: "Drop-in", credits: 1, validityDays: 14, priceDollars: 28, unitNote: "single visit" },
  { id: "pack-5", name: "5-Pack", credits: 5, validityDays: 45, priceDollars: 125, unitNote: "$25 / class" },
  { id: "pack-10", name: "10-Pack", credits: 10, validityDays: 90, priceDollars: 220, unitNote: "$22 / class" },
];
const SLOTS: [string, Practice, string, string, string, number, string, RoomId, number, number][] = [
  ["Morning Mat Pilates", "Pilates", "All levels", "07:00", "07:50", 50, "hannah", "sun", 6, 0],
  ["Joints & Spine Mobility", "Mobility", "Guided floor work", "08:30", "09:20", 50, "devon", "timber", 5, 0],
  ["Midday Vinyasa Flow", "Yoga", "Steady pace", "12:15", "13:05", 50, "tessa", "sun", 10, 2],
  ["Core & Posture Pilates", "Pilates", "Progressive", "17:30", "18:20", 50, "nadia", "sun", 8, 0],
  ["Evening Slow Unwind", "Yoga", "Restorative", "18:45", "19:45", 60, "tessa", "timber", 6, 1],
];
const NAMES = ["Clara Lin", "Samir Patel", "Elena Morales", "Maya Chen", "Jonas Reid", "Aisha Bello", "Owen Brooks", "Hana Kim", "Priya Nair", "Marcus Cole", "Ruby Walsh", "Leo Sato"];
const studioDate = (now: Date, offset = 0) => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return new Date(Date.UTC(Number(p.find((x) => x.type === "year")!.value), Number(p.find((x) => x.type === "month")!.value) - 1, Number(p.find((x) => x.type === "day")!.value) + offset)).toISOString().slice(0, 10);
};
const buildDays = (anchor: string): DayInfo[] => {
  const [y, m, d] = anchor.split("-").map(Number) as [number, number, number];
  return Array.from({ length: 14 }, (_, i) => {
    const dt = new Date(Date.UTC(y, m - 1, d + i, 12));
    return { date: dt.toISOString().slice(0, 10), dow: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(dt), dom: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(dt), label: new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(dt), week: i < 7 ? 0 : 1 };
  });
};
function seedState(now = new Date()): StudioState {
  const anchorDate = studioDate(now);
  const members: Member[] = NAMES.map((name, i) => ({ id: `m-${i + 1}`, code: `CEDAR-${101 + i}`, name, passes: i === 11 ? [] : [{ id: `p-${i + 1}`, packId: i % 3 === 0 ? "pack-5" : i % 3 === 1 ? "pack-10" : "drop-in", creditsLeft: i % 3 === 0 ? 2 : i % 3 === 1 ? 6 : 1, grantedOn: studioDate(now, -15), expiresOn: studioDate(now, 14 + i * 4), ...(i === 4 ? { freeze: { startDate: studioDate(now, 5), endDate: studioDate(now, 12), status: "pending" as const } } : {}) }], creditHistory: i === 11 ? [] : [{ at: `${studioDate(now, -15)}T10:00:00Z`, delta: i % 3 === 0 ? 5 : i % 3 === 1 ? 10 : 1, note: "Pass granted at studio desk" }] }));
  const classes = buildDays(anchorDate).flatMap((day, di) => SLOTS.map(([title, practice, level, startTime, endTime, durationMin, instructorId, roomId, f, w], ti) => {
    const cap = roomId === "sun" ? 10 : 6, fill = di === 0 ? f : Math.min(cap, Math.max(1, (f + di + ti) % (cap + 1))), wait = fill === cap ? (di === 0 ? w : (di + ti) % 3) : 0;
    return { id: `cls-${day.date}-${ti}`, title: di % 2 === 1 && ti === 1 ? "Strength & Mobility" : title, practice, level, date: day.date, startTime, endTime, durationMin, instructorId, roomId, status: "scheduled" as const, bookedMemberIds: members.slice(0, fill).map((m) => m.id), waitlistMemberIds: members.slice(fill, fill + wait).map((m) => m.id) };
  }));
  return { anchorDate, rooms: ROOMS, instructors: INSTRUCTORS, passPacks: PASS_PACKS, classes, members, manager: { id: "mgr-1", name: "Claire Bennett", passcode: "CEDAR-MGR-418" } };
}
export function loadStore(dataPath = process.env.CEDAR_DATA_PATH ?? resolve("data/studio.json"), now = new Date()): StudioState {
  if (existsSync(dataPath)) return JSON.parse(readFileSync(dataPath, "utf8")) as StudioState;
  const state = seedState(now); mkdirSync(dirname(dataPath), { recursive: true }); writeFileSync(dataPath, JSON.stringify(state, null, 2)); return state;
}
const toPublic = (s: StudioState, c: ClassSession): PublicClass => {
  const room = s.rooms.find((r) => r.id === c.roomId)!, bookedCount = Math.min(room.capacity, c.bookedMemberIds.length);
  return { id: c.id, title: c.title, practice: c.practice, level: c.level, date: c.date, startTime: c.startTime, endTime: c.endTime, durationMin: c.durationMin, instructorName: s.instructors.find((i) => i.id === c.instructorId)!.name, roomId: room.id, roomName: room.name, capacity: room.capacity, bookedCount, spotsLeft: Math.max(0, room.capacity - bookedCount), waitlistCount: c.waitlistMemberIds.length, status: c.status };
};
export const getPublicStudio = (s: StudioState): StudioOverview => ({ name: "Cedar Studio", address: "418 Alder Walk", hours: "Open daily 06:45 – 20:15 (PT)", timezone: TZ, timezoneShort: "PT", today: s.anchorDate, instructorCount: s.instructors.length, rooms: s.rooms, passPacks: s.passPacks, days: buildDays(s.anchorDate) });
export function getPublicTimetable(s: StudioState, q: { date?: string; practice?: PracticeFilter; room?: RoomFilter }): TimetableResponse {
  const date = q.date ?? s.anchorDate, practice = q.practice ?? "all", room = q.room ?? "all";
  const dayClasses = s.classes.filter((c) => c.date === date && c.status !== "cancelled").map((c) => toPublic(s, c));
  const classes = dayClasses.filter((c) => (practice === "all" || c.practice === practice) && (room === "all" || c.roomId === room));
  const alternatives = classes.length > 0 ? [] : s.classes.filter((c) => c.date >= date && c.status !== "cancelled" && (practice === "all" || c.practice === practice)).slice(0, 2).map((c) => toPublic(s, c));
  return { date, practice, room, dayTotalCount: dayClasses.length, dayOpenSpots: dayClasses.reduce((sum, c) => sum + c.spotsLeft, 0), dayWaitlistCount: dayClasses.filter((c) => c.waitlistCount > 0).length, classes, alternatives };
}
