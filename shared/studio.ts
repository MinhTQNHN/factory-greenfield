export type Discipline = "Pilates" | "Yoga" | "Mobility";
export type StatusTone = "open" | "low" | "wait" | "cancel";
export interface Room { id: string; name: string; capacity: number; note: string; }
export interface PackOption { id: string; name: string; classes: number; validDays: number; price: number; detail: string; featured: boolean; }
export interface MemberSummary { code: string; name: string; }
export interface TimetableClass { id: string; date: string; startTime: string; durationMin: number; title: string; discipline: Discipline; instructor: string; roomId: string; roomName: string; capacity: number; booked: number; waitlisted: number; cancelled: boolean; started: boolean; }
export interface TimetableResponse { weekStart: string; weekEnd: string; today: string; rooms: Room[]; classes: TimetableClass[]; packs: PackOption[]; }
export const DISCIPLINES: readonly Discipline[] = ["Pilates", "Yoga", "Mobility"];
export const ROOMS: readonly Room[] = [{ id: "sun", name: "Sun Room", capacity: 10, note: "South windows & cork floor" }, { id: "timber", name: "Timber Room", capacity: 6, note: "Cedar walls" }];
export const PACKS: readonly PackOption[] = [
  { id: "drop-in", name: "Drop-in", classes: 1, validDays: 14, price: 28, detail: "1 class · Valid 14 days", featured: false },
  { id: "pack-5", name: "5-Pack", classes: 5, validDays: 45, price: 125, detail: "5 classes · Valid 45 days · Pauseable", featured: true },
  { id: "pack-10", name: "10-Pack", classes: 10, validDays: 90, price: 220, detail: "10 classes · Valid 90 days · Pauseable", featured: false },
];
export const normalizeMemberCode = (v: unknown) => (typeof v === "string" ? v.trim().toUpperCase() : "");
export function memberCodeProblem(value: unknown): string | null {
  const code = normalizeMemberCode(value);
  return !code ? "Enter your personal member code." : /^CEDAR-[A-Z0-9]{4,8}$/.test(code) ? null : "Use a member code like CEDAR-NK42.";
}
export function classStatus(c: Pick<TimetableClass, "cancelled" | "started" | "booked" | "capacity" | "waitlisted">): { tone: StatusTone; label: string; action: "Book spot" | "Join waitlist" | "Closed" | "Cancelled"; disabled: boolean } {
  if (c.cancelled) return { tone: "cancel", label: "Cancelled", action: "Cancelled", disabled: true };
  if (c.started) return { tone: "wait", label: "Started · Closed", action: "Closed", disabled: true };
  const left = Math.max(0, c.capacity - c.booked);
  if (left === 0) return { tone: "wait", label: c.waitlisted > 0 ? `Full · ${c.waitlisted} waiting` : "Full · Waitlist", action: "Join waitlist", disabled: false };
  return { tone: left <= 2 ? "low" : "open", label: `${left} of ${c.capacity} left`, action: "Book spot", disabled: false };
}
export const localIsoDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (iso: string, days: number) => { const [y = 2027, m = 1, d = 1] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10); };
export const mondayOf = (iso: string) => { const [y = 2027, m = 1, d = 1] = iso.split("-").map(Number); const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return addDays(iso, day === 0 ? -6 : 1 - day); };
