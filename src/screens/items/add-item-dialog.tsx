import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { nameProblem, type Item } from "../../../shared/item.ts";

/** Keeps what was typed when saving fails: the person fixes one thing, not everything. */
export function AddItemDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const id = useId();
  const client = useQueryClient();

  const add = useMutation({
    mutationFn: (value: string) => api<Item>("/items", { method: "POST", body: { name: value } }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["items"] });
      setOpen(false);
      setName("");
    },
    onError: (error) => setProblem((error instanceof ApiError && error.message) || "The item was not saved. Try again."),
  });

  function submit() {
    const found = nameProblem(name);
    setProblem(found);
    if (!found && !add.isPending) add.mutate(name.trim());
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setProblem(null); }}>
      <DialogTrigger asChild>
        <Button>Add item</Button>
      </DialogTrigger>
      <DialogContent>
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); submit(); }} noValidate>
          <DialogHeader>
            <DialogTitle>Add item</DialogTitle>
            <DialogDescription>Everyone who can see the list will see it.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={id}>Name</Label>
            <Input id={id} value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" aria-invalid={problem !== null} aria-describedby={problem ? `${id}-problem` : undefined} />
            {problem && <p id={`${id}-problem`} role="alert" className="text-sm text-destructive">{problem}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" aria-disabled={add.isPending}>{add.isPending ? "Adding…" : "Add item"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
