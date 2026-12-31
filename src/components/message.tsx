import type { ReactNode } from "react";

/** What a screen says when it has no content to show: what happened, and what to do next. */
export function Message({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1 border-t py-8">
      <h2 className="font-medium">{title}</h2>
      <p className="max-w-prose text-sm text-muted-foreground">{children}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
