import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "../../shared/studio.ts";

const TONES: Record<StatusTone, string> = { open: "bg-(--open-bg) text-(--open-ink)", low: "bg-(--low-bg) text-(--low-ink)", wait: "bg-(--wait-bg) text-(--wait-ink)", cancel: "bg-(--cancel-bg) text-(--cancel-ink)" };
export function StatusPill({ tone, children, className }: { tone: StatusTone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap tabular-nums", TONES[tone], className)}><span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />{children}</span>;
}
export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={cn("inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "border-foreground bg-foreground text-card" : "border-border bg-card text-foreground hover:bg-accent")}>{children}</button>;
}
