import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { AppFrame } from "@/components/app-frame";
import { Message } from "@/components/message";
import { FilterChip, StatusPill } from "@/components/studio-controls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { addDays, classStatus, DISCIPLINES, memberCodeProblem, normalizeMemberCode, type Discipline, type MemberSummary, type TimetableClass, type TimetableResponse } from "../../../shared/studio.ts";

const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions) => { const [y = 2027, m = 1, d = 1] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" }); };

/** First real screen: Public Studio & Live Weekly Timetable with persisted member code sign-in. */
export function TimetableScreen() {
  const [week, setWeek] = useState<string | undefined>(), [discipline, setDiscipline] = useState<Discipline | "">(""), [room, setRoom] = useState("");
  const [signInOpen, setSignInOpen] = useState(false), [targetClass, setTargetClass] = useState<TimetableClass | null>(null), [notice, setNotice] = useState<string | null>(null);
  const client = useQueryClient();
  const qs = new URLSearchParams([...(week ? [["week", week]] : []), ...(discipline ? [["discipline", discipline]] : []), ...(room ? [["room", room]] : [])]).toString();
  const timetable = useQuery({ queryKey: ["timetable", qs], queryFn: () => api<TimetableResponse>(`/timetable${qs ? `?${qs}` : ""}`) });
  const session = useQuery({ queryKey: ["session"], queryFn: () => api<{ member: MemberSummary | null }>("/session") });
  const signOut = useMutation({ mutationFn: () => api<{ member: null }>("/session", { method: "DELETE" }), onSuccess: () => client.invalidateQueries({ queryKey: ["session"] }) });
  const denied = timetable.error instanceof ApiError && timetable.error.status === 403, member = session.data?.member ?? null;
  const days = Array.from((timetable.data?.classes ?? []).reduce((m, c) => m.set(c.date, [...(m.get(c.date) ?? []), c]), new Map<string, TimetableClass[]>()));

  return (
    <AppFrame
      nav={[{ label: "Timetable", href: "#timetable", current: true }, { label: "Class Packs", href: "#packs" }]}
      actions={member ? <><span className="hidden text-sm text-muted-foreground sm:inline"><strong className="font-semibold text-foreground">{member.name}</strong> · {member.code}</span><Button variant="outline" size="sm" onClick={() => signOut.mutate()}>Sign out</Button></> : <Button variant="outline" onClick={() => { setTargetClass(null); setSignInOpen(true); }}>Member Sign In</Button>}
    >
      <section className="border-b py-8" aria-labelledby="studio-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mb-2 text-xs font-semibold tracking-wider text-primary uppercase">418 Alder Street · Pilates, Yoga &amp; Mobility</p>
          <h1 id="studio-heading" className="mb-3 font-serif text-3xl leading-tight font-normal tracking-tight sm:text-4xl">Quiet neighborhood movement in two sunlit rooms.</h1>
          <p className="mb-5 max-w-prose text-base text-muted-foreground">Check live openings across Sun Room (10 mats) and Timber Room (6 mats) without signing in. Regular members sign in with their personal code.</p>
          <Button asChild size="lg"><a href="#timetable">Reserve an open spot</a></Button>
        </div>
      </section>
      <section id="timetable" className="py-8" aria-labelledby="timetable-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div><h2 id="timetable-heading" className="font-serif text-2xl font-normal sm:text-3xl">Weekly Timetable</h2><p className="mt-1 text-sm text-muted-foreground">All times local studio time. Pass validity is checked on the date of class.</p></div>
            {timetable.data && <div className="inline-flex w-full items-center justify-between overflow-hidden rounded-lg border bg-card sm:w-auto" role="group" aria-label="Week navigation"><button type="button" className="min-h-11 px-3.5 text-sm font-medium hover:bg-accent" onClick={() => setWeek(addDays(timetable.data.weekStart, -7))}>Prev</button><span className="flex min-h-11 flex-1 items-center justify-center border-x px-4 text-sm font-semibold tabular-nums">{fmtDate(timetable.data.weekStart, { month: "short", day: "numeric" })} – {fmtDate(timetable.data.weekEnd, { month: "short", day: "numeric", year: "numeric" })}</span><button type="button" className="min-h-11 px-3.5 text-sm font-medium hover:bg-accent" onClick={() => setWeek(addDays(timetable.data.weekStart, 7))}>Next</button></div>}
          </div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-secondary p-3.5" role="region" aria-label="Filter classes">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Discipline filter"><FilterChip active={discipline === ""} onClick={() => setDiscipline("")}>All disciplines</FilterChip>{DISCIPLINES.map((d) => <FilterChip key={d} active={discipline === d} onClick={() => setDiscipline(d)}>{d}</FilterChip>)}</div>
            <select aria-label="Filter by room" value={room} onChange={(e) => setRoom(e.target.value)} className="min-h-11 w-full rounded-lg border bg-card px-3 text-sm text-foreground sm:w-auto"><option value="">All rooms (Sun &amp; Timber)</option>{(timetable.data?.rooms ?? []).map((r) => <option key={r.id} value={r.id}>{r.name} ({r.capacity} spots)</option>)}</select>
          </div>
          {notice && <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-accent px-4 py-3 text-sm"><span>{notice}</span><button type="button" className="text-xs font-semibold underline" onClick={() => setNotice(null)}>Dismiss</button></div>}
          {timetable.isPending && <div role="status"><span className="sr-only">Loading weekly timetable</span><div aria-hidden className="divide-y rounded-lg border bg-card">{["w-2/5", "w-1/2", "w-1/3"].map((w) => <div key={w} className="flex h-16 items-center justify-between px-4"><Skeleton className={`h-4 ${w}`} /><Skeleton className="h-6 w-24 rounded-full" /></div>)}</div></div>}
          {denied && <Message title="You cannot view this schedule" action={<Button variant="outline" onClick={() => void timetable.refetch()}>Check again</Button>}>Ask the studio manager for access and try again.</Message>}
          {timetable.isError && !denied && <Message title="Timetable did not load" action={<Button variant="outline" onClick={() => void timetable.refetch()}>Try again</Button>}>Nothing is lost. Check your connection and try again.</Message>}
          {timetable.data && days.length === 0 && <Message title="No classes scheduled for this view" action={<Button variant="outline" onClick={() => { setWeek(undefined); setDiscipline(""); setRoom(""); }}>Reset filters</Button>}>Try another week or clear your discipline and room filters.</Message>}
          {days.map(([date, classes]) => (
            <div key={date} className="mt-6 first:mt-0">
              <div className="mb-3 flex items-baseline justify-between border-b border-foreground pb-2"><h3 className="font-serif text-xl font-normal">{fmtDate(date, { weekday: "long", month: "long", day: "numeric" })}</h3>{date === timetable.data?.today && <span className="text-xs font-semibold tracking-wider text-primary uppercase">Today</span>}</div>
              <ul className="divide-y overflow-hidden rounded-lg border bg-card">
                {classes.map((cls) => {
                  const st = classStatus(cls);
                  return (
                    <li key={cls.id} className={`grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 lg:grid-cols-[110px_1.4fr_0.9fr_170px_132px] lg:gap-4 ${st.disabled ? "bg-background" : ""}`}>
                      <div className="tabular-nums"><span className="block text-base font-semibold">{cls.startTime}</span><span className="block text-xs text-muted-foreground">{cls.durationMin} min</span></div>
                      <div className="col-span-2 lg:col-span-1"><p className={`font-serif text-lg ${st.disabled ? "text-muted-foreground" : ""}`}>{cls.title}</p><p className="text-sm text-muted-foreground">{cls.discipline} · {cls.instructor}</p></div>
                      <div className="col-span-2 text-sm lg:col-span-1"><span>{cls.roomName}</span><span className="ml-2 text-xs text-muted-foreground lg:ml-0 lg:block">{cls.capacity}-spot room</span></div>
                      <div className="col-start-2 row-start-1 justify-self-end lg:col-auto lg:row-auto lg:justify-self-start"><StatusPill tone={st.tone}>{st.label}</StatusPill></div>
                      <div className="col-span-2 lg:col-span-1"><button type="button" disabled={st.disabled} onClick={() => member ? setNotice(`Signed in as ${member.name} (${member.code}). Booking for ${cls.title} arrives in the booking unit.`) : (setTargetClass(cls), setSignInOpen(true))} className={`inline-flex min-h-11 w-full items-center justify-center rounded-lg border px-3 text-sm ${st.disabled ? "cursor-not-allowed bg-secondary font-medium text-muted-foreground" : st.action === "Join waitlist" ? "border-primary bg-card font-semibold text-primary hover:bg-accent" : "border-foreground bg-card font-semibold text-foreground hover:bg-secondary"}`}>{st.action}</button></div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section id="packs" className="border-t py-8" aria-labelledby="packs-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="packs-heading" className="mb-4 font-serif text-2xl font-normal">Class Packs</h2>
          <div className="grid gap-3 sm:grid-cols-3">{(timetable.data?.packs ?? []).map((pack) => <div key={pack.id} className={`rounded-lg border p-4 ${pack.featured ? "bg-accent" : "bg-card"}`}><div className="flex items-baseline justify-between gap-2"><h3 className="font-serif text-xl font-normal">{pack.name}</h3><span className="font-serif text-2xl tabular-nums">${pack.price}</span></div><p className="mt-1 text-sm text-muted-foreground">{pack.detail}</p></div>)}</div>
        </div>
      </section>
      <SignInDialog open={signInOpen} onOpenChange={setSignInOpen} targetClass={targetClass} />
    </AppFrame>
  );
}

function SignInDialog({ open, onOpenChange, targetClass }: { open: boolean; onOpenChange: (next: boolean) => void; targetClass?: TimetableClass | null }) {
  const [code, setCode] = useState(""), [problem, setProblem] = useState<string | null>(null), id = useId(), client = useQueryClient();
  const signIn = useMutation({
    mutationFn: (value: string) => api<{ member: MemberSummary }>("/session", { method: "POST", body: { code: value } }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["session"] }); onOpenChange(false); setCode(""); setProblem(null); },
    onError: (err) => setProblem((err instanceof ApiError && err.message) || "Could not sign in. Try again."),
  });
  const submit = () => { const found = memberCodeProblem(code); setProblem(found); if (!found && !signIn.isPending) signIn.mutate(normalizeMemberCode(code)); };
  return (
    <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); setProblem(null); }}>
      <DialogContent className="bg-card">
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
          <DialogHeader><DialogTitle className="font-serif text-xl font-normal">Sign in with your member code</DialogTitle><DialogDescription>Issued at the studio desk. Seeded sample code: CEDAR-NK42.</DialogDescription></DialogHeader>
          {targetClass && <p className="rounded-lg border bg-accent px-3.5 py-2.5 text-sm"><strong>{targetClass.title}</strong> · {targetClass.startTime} · {targetClass.roomName}</p>}
          <div className="grid gap-2"><Label htmlFor={id}>Personal member code</Label><Input id={id} value={code} onChange={(e) => setCode(e.target.value)} placeholder="CEDAR-NK42" autoComplete="username" aria-invalid={problem !== null} aria-describedby={problem ? `${id}-problem` : undefined} />{problem && <p id={`${id}-problem`} role="alert" className="text-sm text-destructive">{problem}</p>}</div>
          <DialogFooter><Button type="submit" aria-disabled={signIn.isPending}>{signIn.isPending ? "Signing in…" : "Sign in"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
