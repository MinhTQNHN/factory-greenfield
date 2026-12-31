import { Hono } from "hono";
import { timetableFilterProblem, type PracticeFilter, type RoomFilter } from "../shared/studio.ts";
import { getPublicStudio, getPublicTimetable, loadStore } from "./store.ts";

export function createApp(options: { dataPath?: string; now?: Date } = {}) {
  const store = loadStore(options.dataPath, options.now);
  const app = new Hono();

  app.get("/api/health", (c) => c.json({ ok: true }));
  app.get("/api/studio", (c) => c.json(getPublicStudio(store)));
  app.get("/api/timetable", (c) => {
    const query = { date: c.req.query("date"), practice: c.req.query("practice"), room: c.req.query("room") };
    const problem = timetableFilterProblem(query);
    if (problem) return c.json({ error: problem }, 400);
    return c.json(getPublicTimetable(store, { date: query.date, practice: query.practice as PracticeFilter | undefined, room: query.room as RoomFilter | undefined }));
  });
  app.all("/api/manager/*", (c) => c.json({ error: "Studio manager sign-in is required." }, 403));
  app.all("/api/*", (c) => c.json({ error: "Not found." }, 404));

  return app;
}
