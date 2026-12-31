import type { DatabaseSync } from "node:sqlite";
import { addDays, INSTRUCTORS, localIsoDate, mondayOf, PACKS, ROOMS, type Discipline, type MemberSummary } from "../shared/studio.ts";

type SeedClass = [dayOffset: number, startTime: string, durationMin: number, title: string, discipline: Discipline, instructor: string, roomId: string, booked: number, waitlisted: number, cancelled: number];

const FIRST_NAMES = ["Maya", "Liam", "Sofia", "Owen", "Elena", "Noah", "Amina", "Lucas", "Chloe", "Mateo", "Zara"] as const;
const LAST_NAMES = ["Patel", "Alvarez", "Lindqvist", "Kim", "Osei", "Mercer", "Vargas"] as const;

export const SEED_MEMBERS: readonly MemberSummary[] = [
  { code: "CEDAR-NK42", name: "Nadia Kowalski" },
  { code: "CEDAR-DB18", name: "Devon Brooks" },
  { code: "CEDAR-PR09", name: "Priya Ramanathan" },
  ...FIRST_NAMES.flatMap((first, fi) =>
    LAST_NAMES.map((last, li) => {
      const idx = fi * LAST_NAMES.length + li;
      return { code: `CEDAR-${first[0]}${last[0]}${String(10 + idx).padStart(2, "0")}`, name: `${first} ${last}` };
    }),
  ),
];

const SEED_CLASSES: readonly SeedClass[] = [
  // Prior week closing days (guaranteed past / closed & cancelled-past)
  [-3, "08:00", 55, "Morning Mat Pilates", "Pilates", "Hannah Okafor", "sun", 8, 0, 0],
  [-3, "12:15", 50, "Spine & Hip Mobility", "Mobility", "Mei-Ling Zhou", "timber", 5, 0, 0],
  [-2, "09:30", 60, "Slow Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 9, 0, 0],
  [-2, "11:00", 55, "Small-Group Pilates", "Pilates", "Claire Brennan", "timber", 6, 1, 0],
  [-1, "10:00", 60, "Sunday Restorative Yoga", "Yoga", "Claire Brennan", "sun", 7, 0, 0],
  [-1, "17:00", 55, "Evening Mobility Unwind", "Mobility", "Mei-Ling Zhou", "timber", 3, 0, 1],
  // Current week (Monday–Sunday)
  [0, "07:30", 55, "Morning Mat Pilates", "Pilates", "Hannah Okafor", "sun", 4, 0, 0],
  [0, "09:00", 60, "Slow Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 6, 0, 0],
  [0, "12:15", 50, "Spine & Hip Mobility", "Mobility", "Mei-Ling Zhou", "timber", 5, 0, 0],
  [0, "17:30", 55, "Small-Group Pilates", "Pilates", "Hannah Okafor", "timber", 6, 2, 0],
  [0, "19:00", 60, "Evening Restorative Yoga", "Yoga", "Claire Brennan", "sun", 4, 0, 1],
  [1, "07:00", 55, "Core Mat Pilates", "Pilates", "Claire Brennan", "sun", 8, 0, 0],
  [1, "10:30", 50, "Joint Mobility Lab", "Mobility", "Mei-Ling Zhou", "timber", 3, 0, 0],
  [1, "18:00", 60, "Warm Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 10, 1, 0],
  [2, "07:30", 55, "Morning Mat Pilates", "Pilates", "Hannah Okafor", "sun", 5, 0, 0],
  [2, "12:15", 50, "Desk Reset Mobility", "Mobility", "Mei-Ling Zhou", "sun", 4, 0, 0],
  [2, "17:45", 60, "Small-Group Yin Yoga", "Yoga", "Claire Brennan", "timber", 5, 0, 0],
  [3, "08:00", 55, "Strength & Alignment Pilates", "Pilates", "Hannah Okafor", "timber", 4, 0, 0],
  [3, "12:30", 50, "Hips & Shoulders Mobility", "Mobility", "Mei-Ling Zhou", "timber", 6, 2, 0],
  [3, "18:30", 60, "Candlelight Flow Yoga", "Yoga", "Tomasz Zielinski", "sun", 6, 0, 0],
  [4, "07:30", 55, "Morning Mat Pilates", "Pilates", "Claire Brennan", "sun", 8, 0, 0],
  [4, "12:00", 50, "Full-Body Mobility", "Mobility", "Mei-Ling Zhou", "sun", 5, 0, 0],
  [4, "17:30", 60, "Unwind Restorative Yoga", "Yoga", "Tomasz Zielinski", "timber", 2, 0, 0],
  [4, "19:00", 55, "Late Pilates Reset", "Pilates", "Hannah Okafor", "sun", 3, 0, 1],
  [5, "09:00", 60, "Saturday Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 10, 2, 0],
  [5, "10:30", 55, "Small-Group Pilates", "Pilates", "Hannah Okafor", "timber", 5, 0, 0],
  [5, "12:00", 50, "Weekend Mobility Flow", "Mobility", "Mei-Ling Zhou", "sun", 4, 0, 0],
  [6, "09:30", 60, "Sunday Slow Yoga", "Yoga", "Claire Brennan", "sun", 5, 0, 0],
  [6, "11:00", 50, "Spine & Breath Mobility", "Mobility", "Mei-Ling Zhou", "timber", 4, 0, 0],
  [6, "16:30", 60, "Evening Restorative Yoga", "Yoga", "Tomasz Zielinski", "timber", 6, 1, 0],
  // Upcoming week (next Monday–Sunday: guaranteed upcoming states on any day of week)
  [7, "07:30", 55, "Morning Mat Pilates", "Pilates", "Hannah Okafor", "sun", 4, 0, 0],
  [7, "09:00", 60, "Slow Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 5, 0, 0],
  [7, "12:15", 50, "Spine & Hip Mobility", "Mobility", "Mei-Ling Zhou", "timber", 5, 0, 0],
  [7, "17:30", 55, "Small-Group Pilates", "Pilates", "Hannah Okafor", "timber", 6, 2, 0],
  [8, "07:00", 55, "Core Mat Pilates", "Pilates", "Claire Brennan", "sun", 8, 0, 0],
  [8, "10:30", 50, "Joint Mobility Lab", "Mobility", "Mei-Ling Zhou", "timber", 2, 0, 0],
  [8, "18:00", 60, "Warm Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 6, 0, 0],
  [9, "07:30", 55, "Morning Mat Pilates", "Pilates", "Hannah Okafor", "sun", 3, 0, 0],
  [9, "12:15", 50, "Desk Reset Mobility", "Mobility", "Mei-Ling Zhou", "sun", 4, 0, 0],
  [9, "17:45", 60, "Small-Group Yin Yoga", "Yoga", "Claire Brennan", "timber", 3, 0, 0],
  [9, "19:15", 60, "Evening Restorative Yoga", "Yoga", "Tomasz Zielinski", "sun", 2, 0, 1],
  [10, "08:00", 55, "Strength & Alignment Pilates", "Pilates", "Hannah Okafor", "timber", 2, 0, 0],
  [10, "18:30", 60, "Candlelight Flow Yoga", "Yoga", "Tomasz Zielinski", "sun", 10, 1, 0],
  [11, "07:30", 55, "Morning Mat Pilates", "Pilates", "Claire Brennan", "sun", 5, 0, 0],
  [11, "12:00", 50, "Full-Body Mobility", "Mobility", "Mei-Ling Zhou", "timber", 4, 0, 0],
  [12, "09:00", 60, "Saturday Vinyasa Flow", "Yoga", "Tomasz Zielinski", "sun", 6, 0, 0],
  [12, "10:30", 55, "Small-Group Pilates", "Pilates", "Hannah Okafor", "timber", 3, 0, 0],
  [13, "09:30", 60, "Sunday Slow Yoga", "Yoga", "Claire Brennan", "sun", 4, 0, 0],
  [13, "11:00", 50, "Spine & Breath Mobility", "Mobility", "Mei-Ling Zhou", "timber", 2, 0, 0],
];

const countOf = (db: DatabaseSync, table: string) => (db.prepare(`SELECT COUNT(*) as n FROM ${table}`).get() as { n: number }).n;

export function seedDatabase(db: DatabaseSync, referenceDate = localIsoDate()) {
  db.exec("BEGIN");
  try {
    if (countOf(db, "rooms") === 0) {
      const stmt = db.prepare("INSERT INTO rooms (id, name, capacity, note) VALUES (?, ?, ?, ?)");
      for (const r of ROOMS) stmt.run(r.id, r.name, r.capacity, r.note);
    }
    if (countOf(db, "instructors") === 0) {
      const stmt = db.prepare("INSERT INTO instructors (id, name) VALUES (?, ?)");
      for (const inst of INSTRUCTORS) stmt.run(inst.id, inst.name);
    }
    if (countOf(db, "packs") === 0) {
      const stmt = db.prepare("INSERT INTO packs (id, name, classes, valid_days, price, detail, featured) VALUES (?, ?, ?, ?, ?, ?, ?)");
      for (const p of PACKS) stmt.run(p.id, p.name, p.classes, p.validDays, p.price, p.detail, p.featured ? 1 : 0);
    }
    if (countOf(db, "members") === 0) {
      const stmt = db.prepare("INSERT INTO members (code, name) VALUES (?, ?)");
      for (const m of SEED_MEMBERS) stmt.run(m.code, m.name);
    }
    if (countOf(db, "classes") === 0) {
      const base = mondayOf(referenceDate);
      const stmt = db.prepare("INSERT INTO classes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
      SEED_CLASSES.forEach((s, i) => stmt.run(`cls-${i + 1}`, addDays(base, s[0]), s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9]));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
