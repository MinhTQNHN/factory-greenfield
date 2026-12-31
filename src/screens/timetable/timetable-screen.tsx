import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Message } from "@/components/message";
import { StudioFrame } from "@/components/studio-frame";
import { ClassRow, FilterChip, PassLedger } from "@/components/studio-shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { PRACTICES, ROOM_FILTERS, type PracticeFilter, type PublicClass, type RoomFilter, type StudioOverview, type TimetableResponse } from "../../../shared/studio.ts";

function initialFilters() {
  const p = new URLSearchParams(window.location.search);
  return { date: /^\d{4}-\d{2}-\d{2}$/.test(p.get("date") ?? "") ? p.get("date")! : undefined, practice: (PRACTICES as readonly string[]).includes(p.get("practice") ?? "") ? (p.get("practice") as PracticeFilter) : "all", room: (ROOM_FILTERS as readonly string[]).includes(p.get("room") ?? "") ? (p.get("room") as RoomFilter) : "all" };
}

export function TimetableScreen() {
  const init = initialFilters();
  const [selectedDate, setSelectedDate] = useState<string | undefined>(init.date), [practice, setPractice] = useState<PracticeFilter>(init.practice), [room, setRoom] = useState<RoomFilter>(init.room), [notice, setNotice] = useState<{ title: string; body: string } | null>(null);
  const studio = useQuery({ queryKey: ["studio"], queryFn: () => api<StudioOverview>("/studio") });
  const activeDate = selectedDate && studio.data?.days.some((d) => d.date === selectedDate) ? selectedDate : studio.data?.today;
  const activeDay = studio.data?.days.find((d) => d.date === activeDate) ?? studio.data?.days[0], week = activeDay?.week ?? 0;

  useEffect(() => {
    if (!activeDate) return;
    const p = new URLSearchParams();
    if (activeDate !== studio.data?.today) p.set("date", activeDate);
    if (practice !== "all") p.set("practice", practice);
    if (room !== "all") p.set("room", room);
    window.history.replaceState(null, "", p.toString() ? `/?${p}` : "/");
  }, [activeDate, practice, room, studio.data?.today]);

  const timetable = useQuery({ queryKey: ["timetable", activeDate, practice, room], enabled: Boolean(activeDate), queryFn: () => api<TimetableResponse>(`/timetable?date=${activeDate}&practice=${practice}&room=${room}`) });
  const denied = (studio.error instanceof ApiError && studio.error.status === 403) || (timetable.error instanceof ApiError && timetable.error.status === 403);
  const weekDays = studio.data?.days.filter((d) => d.week === week) ?? [];
  const weekRanges = [studio.data?.days.slice(0, 7), studio.data?.days.slice(7, 14)].map((w) => (w?.length ? `${w[0]!.dom} – ${w[w.length - 1]!.dom}` : ""));
  const otherRoom: RoomFilter = room === "sun" ? "timber" : "sun", otherRoomLabel = otherRoom === "timber" ? "Timber Room" : "Sun Room";
  const openClassNotice = (c: PublicClass) => setNotice({ title: `${c.spotsLeft === 0 ? "Join waitlist" : "Book spot"} · ${c.title}`, body: `${activeDay?.label ?? c.date} · ${c.startTime}–${c.endTime} (${studio.data?.timezoneShort ?? "PT"}) with ${c.instructorName} in ${c.roomName}. Sign in with your member code to reserve once member sign-in opens.` });

  return (
    <StudioFrame footerText={studio.data ? `${studio.data.name} · ${studio.data.address} · ${studio.data.hours}` : undefined} onMemberSignIn={() => setNotice({ title: "Member sign in", body: "Sign in with your Cedar Studio member code to view passes and reserve classes once member sign-in is enabled." })} onManagerSignIn={() => setNotice({ title: "Studio manager access", body: "Studio manager tools are protected by a separate studio passcode and are never accessible to visitors or regular members." })}>
      <section className="border-b py-8 sm:py-12" aria-labelledby="studio-heading">
        <div className="mx-auto grid max-w-[var(--max-w)] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-widest text-primary uppercase">Neighborhood Pilates · Yoga · Mobility</p>
            <h1 id="studio-heading" className="mb-4 font-serif text-3xl leading-tight font-normal tracking-tight sm:text-5xl">Small-room movement, with live spots before you leave home.</h1>
            <p className="mb-6 max-w-prose text-base text-muted-foreground">Two quiet cedar-lined rooms capped at 10 and 6 mats. Check live availability for the week, inspect our straightforward pass packs, and sign in with your member code to reserve or join a waitlist.</p>
            <div className="mb-6 flex flex-wrap items-center gap-4"><Button asChild className="min-h-12 w-full rounded-lg px-6 text-sm font-semibold sm:w-auto"><a href="#timetable">See live spots this week</a></Button><a href="#passes" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-primary underline underline-offset-4">Compare pass packs</a></div>
            <div className="flex flex-wrap gap-6 border-t pt-4 text-sm text-muted-foreground tabular-nums"><span><strong className="text-foreground">Sun Room</strong> · 10 spots max</span><span><strong className="text-foreground">Timber Room</strong> · 6 spots max</span><span><strong className="text-foreground">{studio.data?.instructorCount ?? 4}</strong> resident instructors</span></div>
          </div>
          <figure className="overflow-hidden rounded-lg border bg-card">
            <svg className="block h-auto w-full" viewBox="0 0 460 270" fill="none" role="img" aria-label="Warm sunlit illustration of Cedar Studio's slatted cedar wall and morning light across the studio floor">
              <rect width="460" height="270" fill="var(--surface-warm)" /><polygon points="150,0 460,0 460,185 240,270 70,270" fill="var(--surface)" opacity="0.7" />{[28, 48, 68, 88, 108].map((x) => <rect key={x} x={x} y="24" width="12" height="170" rx="2" fill="var(--warn)" opacity="0.28" />)}
              <path d="M292 194 V92 C292 58 320 36 352 36 C384 36 412 58 412 92 V194 Z" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" /><line x1="352" y1="36" x2="352" y2="194" stroke="var(--line)" strokeWidth="1.2" /><line x1="292" y1="126" x2="412" y2="126" stroke="var(--line)" strokeWidth="1.2" /><line x1="0" y1="194" x2="460" y2="194" stroke="var(--line)" strokeWidth="1.5" />
              <path d="M188 194 C188 150 202 118 228 90" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" /><ellipse cx="212" cy="126" rx="14" ry="5" transform="rotate(-32 212 126)" fill="var(--accent)" opacity="0.72" /><ellipse cx="195" cy="144" rx="13" ry="4.5" transform="rotate(28 195 144)" fill="var(--accent)" opacity="0.58" />
              <rect x="116" y="216" width="54" height="22" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.2" /><rect x="188" y="216" width="54" height="22" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.2" /><rect x="260" y="216" width="54" height="22" rx="4" fill="var(--warn-soft)" stroke="var(--warn)" strokeWidth="1.2" />
            </svg>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground tabular-nums"><span><strong className="text-foreground">{activeDay?.label ?? "Loading schedule"}</strong> · {timetable.data?.dayTotalCount ?? 0} classes scheduled</span><span>{timetable.data?.dayOpenSpots ?? 0} open spots · {timetable.data?.dayWaitlistCount ?? 0} waitlists</span></figcaption>
          </figure>
        </div>
      </section>
      <section id="timetable" className="border-b py-10 sm:py-12" aria-labelledby="timetable-heading">
        <div className="mx-auto max-w-[var(--max-w)] px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 id="timetable-heading" className="font-serif text-3xl font-normal tracking-tight">Live Weekly Timetable</h2><p className="text-sm text-muted-foreground">2-week studio schedule · Public availability only; attendee lists stay private.</p></div><span className="text-xs text-muted-foreground tabular-nums">Studio local time ({studio.data?.timezoneShort ?? "PT"})</span></div>
          {denied && <Message title="Timetable access is restricted" action={<Button variant="outline" onClick={() => void studio.refetch()}>Check again</Button>}>Ask the studio manager if this schedule should be visible.</Message>}
          {(studio.isError || timetable.isError) && !denied && <Message title="Timetable did not load" action={<Button variant="outline" onClick={() => { void studio.refetch(); void timetable.refetch(); }}>Try again</Button>}>Nothing is lost. Check your connection and try again.</Message>}
          {(studio.isPending || timetable.isPending) && !studio.isError && !timetable.isError && <div role="status" className="space-y-3"><span className="sr-only">Loading weekly timetable</span>{[1, 2, 3].map((n) => <Skeleton key={n} className="h-20 w-full rounded-lg" />)}</div>}
          {studio.data && timetable.data && (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2" role="group" aria-label="Choose schedule week">{([0, 1] as const).map((w) => <button key={w} type="button" aria-pressed={week === w} onClick={() => setSelectedDate(studio.data.days[w * 7]?.date)} className={week === w ? "min-h-11 rounded-lg border border-primary bg-accent px-3.5 text-sm font-semibold text-accent-foreground tabular-nums" : "min-h-11 rounded-lg border bg-card px-3.5 text-sm font-medium text-foreground tabular-nums"}>{w === 0 ? `This week · ${weekRanges[0]}` : `Next week · ${weekRanges[1]}`}</button>)}</div><span className="text-xs text-muted-foreground tabular-nums">Showing {activeDay?.dow} {activeDay?.dom} · {timetable.data.classes.length} of {timetable.data.dayTotalCount} classes</span></div>
              <div className="mb-5 grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="Choose day of week">{weekDays.map((d) => <button key={d.date} type="button" aria-pressed={d.date === activeDay?.date} onClick={() => setSelectedDate(d.date)} className={d.date === activeDay?.date ? "flex min-h-14 flex-col items-center justify-center rounded-lg border border-primary bg-accent px-1.5 py-2 text-accent-foreground tabular-nums" : "flex min-h-14 flex-col items-center justify-center rounded-lg border bg-card px-1.5 py-2 text-foreground tabular-nums hover:border-primary"}><span className="text-xs tracking-wider uppercase">{d.dow}</span><span className="text-sm font-semibold">{d.dom}</span></button>)}</div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by practice"><span className="mr-1 text-xs text-muted-foreground">Practice</span>{PRACTICES.map((p) => <FilterChip key={p} active={practice === p} onClick={() => setPractice(p)}>{p === "all" ? "All" : p}</FilterChip>)}</div><div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by room"><span className="mr-1 text-xs text-muted-foreground">Room</span><FilterChip active={room === "all"} onClick={() => setRoom("all")}>Both rooms</FilterChip><FilterChip active={room === "sun"} onClick={() => setRoom("sun")}>Sun Room (10)</FilterChip><FilterChip active={room === "timber"} onClick={() => setRoom("timber")}>Timber Room (6)</FilterChip></div></div>
              {timetable.data.classes.length === 0 ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-secondary px-4 py-3 text-xs text-muted-foreground" role="status"><span>Showing <strong className="text-foreground">0 classes</strong> for <strong className="text-foreground">{practice === "all" ? "all practices" : practice}</strong> in <strong className="text-foreground">{room === "all" ? "both rooms" : room === "sun" ? "Sun Room" : "Timber Room"}</strong> on <strong className="text-foreground">{activeDay?.dow} {activeDay?.dom}</strong></span><span>{timetable.data.dayTotalCount} total classes scheduled</span></div>
                  <Message title={`No ${practice === "all" ? "" : `${practice} `}classes in ${room === "sun" ? "Sun Room" : room === "timber" ? "Timber Room" : "this view"} on ${activeDay?.label ?? "this day"}`} action={<><Button className="min-h-11 rounded-lg" onClick={() => { setPractice("all"); setRoom("all"); }}>Show all {activeDay?.dow} classes</Button>{room !== "all" && <Button variant="outline" className="min-h-11 rounded-lg" onClick={() => setRoom(otherRoom)}>Switch room to {otherRoomLabel}</Button>}</>}>Cedar Studio hosts Mobility sessions in the quieter 6-mat Timber Room so instructors can coach floor work closely. Reset your filters or switch rooms to browse open mats.</Message>
                  {timetable.data.alternatives.length > 0 && <div><h3 className="mb-3 font-serif text-xl font-normal">Next {practice === "all" ? "open" : practice} sessions in {otherRoomLabel}</h3><ul className="overflow-hidden rounded-lg border bg-card">{timetable.data.alternatives.map((c) => <ClassRow key={c.id} session={c} datePrefix={studio.data.days.find((d) => d.date === c.date)?.dom} onSelect={openClassNotice} />)}</ul></div>}
                </div>
              ) : (
                <><p className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">{activeDay?.label}</p><ul className="overflow-hidden rounded-lg border bg-card">{timetable.data.classes.map((c) => <ClassRow key={c.id} session={c} onSelect={openClassNotice} />)}</ul><p className="mt-4 text-xs text-muted-foreground tabular-nums">Showing {timetable.data.classes.length} of {timetable.data.dayTotalCount} classes for {activeDay?.label}. Choose another day or switch to Next week to browse the full 2-week schedule.</p></>
              )}
            </>
          )}
        </div>
      </section>
      {studio.data && (
        <section className="py-10 sm:py-12" aria-label="Rooms and Class Passes">
          <div className="mx-auto grid max-w-[var(--max-w)] grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
            <div id="rooms"><h2 className="mb-1.5 font-serif text-2xl font-normal">Two Calm Rooms</h2><p className="mb-5 text-sm text-muted-foreground">Strict capacity limits mean every mat has space to move and instructors can offer personal guidance.</p>{studio.data.rooms.map((r) => <div key={r.id} className="border-t py-5 last:border-b"><div className="mb-1.5 flex items-baseline justify-between gap-4"><h3 className="font-serif text-lg font-normal">{r.name}</h3><span className="text-xs font-semibold text-primary tabular-nums">{r.capacity} mats maximum</span></div><p className="mb-3 text-sm text-muted-foreground">{r.description}</p><div className="flex flex-wrap gap-1.5" aria-hidden="true">{Array.from({ length: r.capacity }).map((_, i) => <span key={i} className={r.id === "sun" ? "h-2 w-3.5 rounded-xs bg-primary opacity-85" : "h-2 w-3.5 rounded-xs bg-warn opacity-85"} />)}</div></div>)}</div>
            <div id="passes"><h2 className="mb-1.5 font-serif text-2xl font-normal">Class Pass Packs</h2><p className="mb-5 text-sm text-muted-foreground">No subscriptions or auto-renewals. Passes are settled in person at the studio desk and added straight to your member code.</p><PassLedger packs={studio.data.passPacks} /><p className="mt-4 rounded-lg bg-secondary px-4 py-3 text-xs leading-relaxed text-muted-foreground"><strong className="text-foreground">Clear pass rules:</strong> Bookings automatically use your soonest-expiring pass valid on the class date. Cancel at least <strong className="text-foreground">6 hours</strong> before class for an automatic credit refund; later cancellations free your spot for the waitlist without refund. Traveling? Any active pass is eligible for a manager-reviewed <strong className="text-foreground">3–30 day freeze</strong>.</p></div>
          </div>
        </section>
      )}
      <Dialog open={notice !== null} onOpenChange={(open) => !open && setNotice(null)}><DialogContent><DialogHeader><DialogTitle className="font-serif font-normal">{notice?.title}</DialogTitle><DialogDescription>{notice?.body}</DialogDescription></DialogHeader></DialogContent></Dialog>
    </StudioFrame>
  );
}
