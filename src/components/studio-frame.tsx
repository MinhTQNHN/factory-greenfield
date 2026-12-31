import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

const NAV = [["timetable", "#timetable", "Timetable"], ["rooms", "#rooms", "Rooms"], ["passes", "#passes", "Class passes"]] as const;

export function StudioFrame({ activeNav = "timetable", footerText = "Cedar Studio · 418 Alder Walk · Open daily 06:45 – 20:15 (PT)", onMemberSignIn, onManagerSignIn, children }: { activeNav?: "timetable" | "rooms" | "passes"; footerText?: string; onMemberSignIn: () => void; onManagerSignIn: () => void; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-background">
        <div className="mx-auto flex min-h-18 max-w-[var(--max-w)] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:flex-nowrap sm:px-6">
          <a href="#top" className="inline-flex min-h-11 items-center gap-2.5 font-serif text-xl tracking-tight"><svg className="size-6 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2" y="3" width="4" height="18" rx="1.5" fill="var(--accent)" /><rect x="10" y="6" width="4" height="15" rx="1.5" fill="var(--accent)" opacity="0.72" /><rect x="18" y="9" width="4" height="12" rx="1.5" fill="var(--warn)" opacity="0.78" /></svg><span>Cedar Studio</span></a>
          <nav aria-label="Primary" className="order-3 flex w-full items-center justify-between gap-2 border-t pt-1 sm:order-none sm:w-auto sm:justify-center sm:gap-5 sm:border-t-0 sm:pt-0">{NAV.map(([id, href, label]) => <a key={id} href={href} aria-current={activeNav === id ? "page" : undefined} className={activeNav === id ? "inline-flex min-h-11 items-center border-b-2 border-primary px-1.5 text-sm font-medium text-foreground" : "inline-flex min-h-11 items-center border-b-2 border-transparent px-1.5 text-sm text-muted-foreground hover:text-foreground"}>{label}</a>)}</nav>
          <Button variant="outline" className="min-h-11 rounded-lg bg-card px-4 text-sm" onClick={onMemberSignIn}>Member sign in</Button>
        </div>
      </header>
      <main id="top">{children}</main>
      <footer className="border-t py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-[var(--max-w)] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>{footerText}</span>
          <div className="flex flex-wrap gap-5"><button type="button" onClick={onMemberSignIn} className="min-h-11 underline underline-offset-4 hover:text-foreground">Member sign in</button><button type="button" onClick={onManagerSignIn} className="min-h-11 underline underline-offset-4 hover:text-foreground">Studio manager</button></div>
        </div>
      </footer>
    </div>
  );
}
