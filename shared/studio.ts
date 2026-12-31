export const PRACTICES = ["all", "Pilates", "Yoga", "Mobility"] as const;
export const ROOM_FILTERS = ["all", "sun", "timber"] as const;
export type Practice = "Pilates" | "Yoga" | "Mobility";
export type PracticeFilter = (typeof PRACTICES)[number];
export type RoomId = "sun" | "timber";
export type RoomFilter = (typeof ROOM_FILTERS)[number];

export interface RoomInfo { id: RoomId; name: string; capacity: number; description: string }
export interface PassPack { id: string; name: string; credits: number; validityDays: number; priceDollars: number; unitNote: string }
export interface DayInfo { date: string; dow: string; dom: string; label: string; week: 0 | 1 }
export interface PublicClass { id: string; title: string; practice: Practice; level: string; date: string; startTime: string; endTime: string; durationMin: number; instructorName: string; roomId: RoomId; roomName: string; capacity: number; bookedCount: number; spotsLeft: number; waitlistCount: number; status: "scheduled" | "cancelled" }
export interface StudioOverview { name: string; address: string; hours: string; timezone: string; timezoneShort: string; today: string; instructorCount: number; rooms: RoomInfo[]; passPacks: PassPack[]; days: DayInfo[] }
export interface TimetableResponse { date: string; practice: PracticeFilter; room: RoomFilter; dayTotalCount: number; dayOpenSpots: number; dayWaitlistCount: number; classes: PublicClass[]; alternatives: PublicClass[] }
export function timetableFilterProblem(q: { date?: unknown; practice?: unknown; room?: unknown }): string | null {
  if (q.date !== undefined && (typeof q.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(q.date))) return "Choose a valid calendar date.";
  if (q.practice !== undefined && (typeof q.practice !== "string" || !(PRACTICES as readonly string[]).includes(q.practice))) return "Choose a valid practice filter.";
  return q.room !== undefined && (typeof q.room !== "string" || !(ROOM_FILTERS as readonly string[]).includes(q.room)) ? "Choose a valid studio room filter." : null;
}
