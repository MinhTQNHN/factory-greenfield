import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AppFrame } from "@/components/app-frame";
import { Message } from "@/components/message";
import { FilterChip, StatusPill } from "@/components/studio-controls";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { addDays, classStatus, DISCIPLINES, localIsoDate, mondayOf, PACKS, ROOMS, type Discipline, type TimetableClass, type TimetableResponse } from "../../../shared/studio.ts";
import { ClassStylesSection, PassPacksSection, RoomsSection, StudioHero } from "./studio-sections";

const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions) => {
  const [y = 2027, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
};

/** Public Cedar Studio landing page and read-only live weekly timetable. */
export function TimetableScreen() {
  const [week, setWeek] = useState<string | undefined>();
  const [day, setDay] = useState("");
  const [discipline, setDiscipline] = useState<Discipline | "">("");
  const [room, setRoom] = useState("");

  const qs = new URLSearchParams([
    ...(week ? [["week", week]] : []),
    ...(day ? [["day", day]] : []),
    ...(discipline ? [["discipline", discipline]] : []),
    ...(room ? [["room", room]] : []),
  ]).toString();

  const timetable = useQuery({
    queryKey: ["timetable", qs],
    queryFn: () => api<TimetableResponse>(`/timetable${qs ? `?${qs}` : ""}`),
  });

  const denied = timetable.error instanceof ApiError && timetable.error.status === 403;
  const visibleWeekStart = timetable.data?.weekStart ?? week ?? mondayOf(localIsoDate());
  const currentWeekStart = mondayOf(timetable.data?.today ?? localIsoDate());
  const isOtherWeek = visibleWeekStart !== currentWeekStart;
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(visibleWeekStart, i));
  const rooms = timetable.data?.rooms ?? ROOMS;
  const packs = timetable.data?.packs ?? PACKS;
  const days = Array.from(
    (timetable.data?.classes ?? []).reduce((m, c) => m.set(c.date, [...(m.get(c.date) ?? []), c]), new Map<string, TimetableClass[]>()),
  );

  const stepWeek = (nextWeekStart: string | undefined) => {
    setWeek(nextWeekStart);
    setDay("");
  };

  const resetFilters = () => {
    setWeek(undefined);
    setDay("");
    setDiscipline("");
    setRoom("");
  };

  return (
    <AppFrame
      nav={[
        { label: "Studio", href: "#studio" },
        { label: "Rooms", href: "#rooms" },
        { label: "Styles", href: "#styles" },
        { label: "Timetable", href: "#timetable", current: true },
        { label: "Class Packs", href: "#packs" },
      ]}
    >
      <StudioHero />
      <RoomsSection rooms={rooms} />
      <ClassStylesSection />

      <section id="timetable" className="py-8" aria-labelledby="timetable-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="timetable-heading" className="font-serif text-2xl font-normal sm:text-3xl">Weekly Timetable</h2>
              <p className="mt-1 text-sm text-muted-foreground">All times local studio time. Live openings across Sun Room and Timber Room.</p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              {isOtherWeek && (
                <Button variant="outline" className="min-h-11" onClick={() => stepWeek(undefined)}>
                  This week
                </Button>
              )}
              <div className="inline-flex min-w-0 flex-1 items-center justify-between overflow-hidden rounded-lg border bg-card sm:flex-none" role="group" aria-label="Week navigation">
                <button type="button" className="min-h-11 px-3 text-sm font-medium hover:bg-accent sm:px-3.5" onClick={() => stepWeek(addDays(visibleWeekStart, -7))}>
                  Prev
                </button>
                <span className="flex min-h-11 flex-1 items-center justify-center border-x px-2 text-center text-xs font-semibold tabular-nums sm:px-4 sm:text-sm">
                  {fmtDate(visibleWeekStart, { month: "short", day: "numeric" })} – {fmtDate(addDays(visibleWeekStart, 6), { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <button type="button" className="min-h-11 px-3 text-sm font-medium hover:bg-accent sm:px-3.5" onClick={() => stepWeek(addDays(visibleWeekStart, 7))}>
                  Next
                </button>
              </div>
            </div>
          </div>

          <div className="mb-6 space-y-3 rounded-lg border bg-secondary p-3.5" role="region" aria-label="Filter classes">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Day filter">
              <FilterChip active={day === ""} onClick={() => setDay("")}>All days</FilterChip>
              {weekDays.map((iso) => (
                <FilterChip key={iso} active={day === iso} onClick={() => setDay(iso)}>
                  {fmtDate(iso, { weekday: "short", month: "short", day: "numeric" })}
                </FilterChip>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Class style filter">
                <FilterChip active={discipline === ""} onClick={() => setDiscipline("")}>All styles</FilterChip>
                {DISCIPLINES.map((d) => (
                  <FilterChip key={d} active={discipline === d} onClick={() => setDiscipline(d)}>{d}</FilterChip>
                ))}
              </div>
              <select aria-label="Filter by room" value={room} onChange={(e) => setRoom(e.target.value)} className="min-h-11 w-full rounded-lg border bg-card px-3 text-sm text-foreground sm:w-auto">
                <option value="">All rooms</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.name} ({r.capacity} spots)</option>
                ))}
              </select>
            </div>
          </div>

          {timetable.isPending && (
            <div role="status">
              <span className="sr-only">Loading weekly timetable</span>
              <div aria-hidden className="divide-y rounded-lg border bg-card">
                {["w-2/5", "w-1/2", "w-1/3"].map((w) => (
                  <div key={w} className="flex h-16 items-center justify-between px-4">
                    <Skeleton className={`h-4 ${w}`} />
                    <Skeleton className="h-6 w-28 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {denied && (
            <Message title="You cannot view this schedule" action={<Button variant="outline" className="min-h-11" onClick={() => void timetable.refetch()}>Check again</Button>}>
              Ask the studio manager for access and try again.
            </Message>
          )}

          {timetable.isError && !denied && (
            <Message title="Timetable did not load" action={<Button variant="outline" className="min-h-11" onClick={() => void timetable.refetch()}>Try again</Button>}>
              Nothing is lost. Check your connection and try again.
            </Message>
          )}

          {timetable.data && days.length === 0 && (
            <Message title="No classes scheduled for this view" action={<Button variant="outline" className="min-h-11" onClick={resetFilters}>Reset filters</Button>}>
              No classes match the selected week and filters. Reset filters to return to the full current week.
            </Message>
          )}

          {days.map(([date, classes]) => (
            <div key={date} className="mt-6 first:mt-0">
              <div className="mb-3 flex items-baseline justify-between border-b border-foreground pb-2">
                <h3 className="font-serif text-xl font-normal">{fmtDate(date, { weekday: "long", month: "long", day: "numeric" })}</h3>
                {date === timetable.data?.today && <span className="text-xs font-semibold tracking-wider text-primary uppercase">Today</span>}
              </div>
              <ul className="divide-y overflow-hidden rounded-lg border bg-card">
                {classes.map((cls) => {
                  const st = classStatus(cls);
                  return (
                    <li key={cls.id} className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-4 md:grid-cols-[100px_1.5fr_1fr_auto] md:gap-4 ${st.disabled ? "bg-background" : ""}`}>
                      <div className="tabular-nums">
                        <span className="block text-base font-semibold">{cls.startTime}</span>
                        <span className="block text-xs text-muted-foreground">{cls.durationMin} min</span>
                      </div>
                      <div className="col-span-2 md:col-span-1">
                        <p className={`font-serif text-lg ${st.disabled ? "text-muted-foreground" : ""}`}>{cls.title}</p>
                        <p className="text-sm text-muted-foreground">{cls.discipline} · {cls.instructor}</p>
                      </div>
                      <div className="col-span-2 text-sm md:col-span-1">
                        <span>{cls.roomName}</span>
                        <span className="ml-2 text-xs text-muted-foreground md:ml-0 md:block">{cls.capacity} spots</span>
                      </div>
                      <div className="col-start-2 row-start-1 justify-self-end md:col-auto md:row-auto">
                        <StatusPill tone={st.tone}>{st.label}</StatusPill>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <PassPacksSection packs={packs} />
    </AppFrame>
  );
}
