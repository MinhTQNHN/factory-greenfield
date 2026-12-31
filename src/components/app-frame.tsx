import type { ReactNode } from "react";

export interface NavItem { label: string; href: string; current?: boolean; badge?: number; }
export function AppFrame({ nav, actions, modeLabel, children }: { nav: NavItem[]; actions?: ReactNode; modeLabel?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <a href="#top" className="inline-flex min-h-11 items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Cedar Studio home">
              <svg className="size-7 shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="6" stroke="var(--accent)" strokeWidth="1.6" /><path d="M16 7V25M16 11L10.5 16.5M16 11L21.5 16.5M16 17L11 22M16 17L21 22" stroke="var(--text)" strokeWidth="1.6" strokeLinecap="round" /></svg>
              <span className="font-serif text-xl tracking-tight">Cedar Studio</span>
            </a>
            {modeLabel && <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">{modeLabel}</span>}
          </div>
          <nav aria-label="Primary" className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1 border-t pt-1 sm:order-2 sm:w-auto sm:gap-6 sm:border-t-0 sm:pt-0">
            {nav.map((item) => <a key={item.label} href={item.href} aria-current={item.current ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-1.5 border-b-2 px-0.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${item.current ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{item.label}{item.badge ? <span className="rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums">{item.badge}</span> : null}</a>)}
          </nav>
          {actions && <div className="order-2 flex items-center gap-2 sm:order-3 sm:gap-3">{actions}</div>}
        </div>
      </header>
      <main id="top" className="flex-1">{children}</main>
      <footer className="border-t py-6 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span><strong className="font-semibold text-foreground">Cedar Studio</strong> · 418 Alder Street · Sun Room (10 spots) &amp; Timber Room (6 spots)</span>
          <span>No online card checkout · Pay in person at the studio desk</span>
        </div>
      </footer>
    </div>
  );
}
