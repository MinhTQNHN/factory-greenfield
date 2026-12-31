import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PassPack, PublicClass } from "../../shared/studio.ts";

export function AvailabilityBadge({ session }: { session: Pick<PublicClass, "capacity" | "bookedCount" | "spotsLeft" | "waitlistCount" | "status"> }) {
  const state = session.status === "cancelled" ? "cancelled" : session.spotsLeft === 0 ? "full" : session.spotsLeft <= 2 ? "low" : "open";
  const pct = Math.min(100, Math.round((session.bookedCount / Math.max(1, session.capacity)) * 100));
  const label = state === "cancelled" ? "Cancelled" : state === "full" ? (session.waitlistCount > 0 ? `Full · ${session.waitlistCount} on waitlist` : "Full · Waitlist open") : `${session.spotsLeft} of ${session.capacity} spots left`;
  return (
    <div className="tabular-nums">
      <span className={cn("mb-1.5 inline-block rounded-sm px-2.5 py-0.5 text-xs font-semibold", state === "open" && "bg-accent text-accent-foreground", state === "low" && "bg-warn-soft text-warn", (state === "full" || state === "cancelled") && "bg-full-soft text-full")}>{label}</span>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary" aria-hidden="true"><div className={cn("h-full", state === "open" && "bg-primary", state === "low" && "bg-warn", (state === "full" || state === "cancelled") && "bg-full")} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
export function ClassRow({ session, datePrefix, onSelect }: { session: PublicClass; datePrefix?: string; onSelect: (c: PublicClass) => void }) {
  const full = session.spotsLeft === 0;
  return (
    <li className="grid grid-cols-1 items-center gap-3 border-b p-4 last:border-b-0 sm:px-5 lg:grid-cols-[128px_minmax(0,1.4fr)_minmax(0,1fr)_176px_132px] lg:gap-4">
      <div className="tabular-nums"><strong className="block text-base font-semibold">{datePrefix ? `${datePrefix} · ${session.startTime}` : session.startTime}</strong><span className="text-xs text-muted-foreground">{session.durationMin} min · ends {session.endTime}</span></div>
      <div className="min-w-0"><h3 className="font-serif text-lg font-normal">{session.title}</h3><span className="text-xs text-muted-foreground">{session.practice} · {session.level}</span></div>
      <div className="text-sm"><div>{session.instructorName}</div><span className="text-xs text-muted-foreground">{session.roomName} · {session.capacity} spots max</span></div>
      <AvailabilityBadge session={session} />
      <div className="flex lg:justify-end"><Button variant="outline" disabled={session.status === "cancelled"} onClick={() => onSelect(session)} className={cn("min-h-11 w-full rounded-lg text-sm font-semibold lg:w-auto lg:min-w-28", full ? "border-border bg-background text-foreground" : "border-primary bg-transparent text-primary hover:bg-accent")}>{full ? "Join waitlist" : "Book spot"}</Button></div>
    </li>
  );
}
export function PassLedger({ packs }: { packs: PassPack[] }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      {packs.map((pack) => (
        <div key={pack.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b px-5 py-4 last:border-b-0">
          <div><h3 className="font-serif text-lg font-normal">{pack.name}</h3><p className="text-sm text-muted-foreground">{pack.credits} {pack.credits === 1 ? "class credit" : "class credits"} · Valid {pack.validityDays} days from grant</p></div>
          <div className="text-right tabular-nums"><strong className="block font-serif text-2xl font-normal">${pack.priceDollars}</strong><span className="text-xs text-muted-foreground">{pack.unitNote}</span></div>
        </div>
      ))}
    </div>
  );
}
export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={cn("inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-3.5 text-sm transition-colors", active ? "border-foreground bg-foreground font-medium text-card" : "border-border bg-card text-foreground hover:border-primary")}>{children}</button>;
}
