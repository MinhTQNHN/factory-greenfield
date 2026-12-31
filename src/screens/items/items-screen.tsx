import { useQuery } from "@tanstack/react-query";
import { Message } from "@/components/message";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import type { Item } from "../../../shared/item.ts";
import { AddItemDialog } from "./add-item-dialog";

/** Sample screen: shows how a screen handles every state. Replace it with the first real one. */
export function ItemsScreen() {
  const items = useQuery({ queryKey: ["items"], queryFn: () => api<Item[]>("/items") });
  const denied = items.error instanceof ApiError && items.error.status === 403;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Items</h1>
        {items.data && items.data.length > 0 && <AddItemDialog />}
      </header>

      {items.isPending && <LoadingList />}
      {denied && (
        <Message title="You cannot see these items" action={<Button variant="outline" onClick={() => void items.refetch()}>Check again</Button>}>
          Ask the owner of this workspace to give you access.
        </Message>
      )}
      {items.isError && !denied && (
        <Message title="Items did not load" action={<Button variant="outline" onClick={() => void items.refetch()}>Try again</Button>}>
          Nothing is lost. Check your connection and try again.
        </Message>
      )}
      {items.data?.length === 0 && (
        <Message title="No items yet" action={<AddItemDialog />}>
          Add the first one to start the list.
        </Message>
      )}
      {items.data && items.data.length > 0 && (
        <ul className="divide-y border-y">
          {items.data.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-4 py-3">
              <span className="min-w-0 wrap-anywhere">{item.name}</span>
              <time dateTime={item.createdAt} className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {new Date(item.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
              </time>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

/** The shape of the list, so nothing jumps when it arrives. */
function LoadingList() {
  return (
    <div role="status">
      <span className="sr-only">Loading items</span>
      <div aria-hidden className="divide-y border-y">
        {["w-2/5", "w-3/5", "w-1/3"].map((width) => (
          <div key={width} className="flex h-12 items-center justify-between">
            <Skeleton className={`h-4 ${width}`} />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
