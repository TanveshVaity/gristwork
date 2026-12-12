"use client";
import { startTransition, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { errorMessage, send } from "@/lib/api";
import type { Item } from "@/lib/items";
import { card } from "@/lib/styles";

const field = "w-full rounded-lg border border-border bg-bg px-3 text-sm outline-none focus-visible:border-fg focus-visible:ring-2 focus-visible:ring-fg/30";
const button = "h-10 shrink-0 cursor-pointer rounded-lg border border-border px-4 text-sm font-semibold hover:bg-fg/5 disabled:cursor-wait disabled:opacity-60";

export default function ItemActions({ item, today }: { item: Item; today: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: FormEvent<HTMLFormElement>, done: string) {
    e.preventDefault();
    const entries = Object.fromEntries(new FormData(e.currentTarget));
    const body = Object.fromEntries(Object.entries(entries).map(([key, value]) => [key, value || null]));
    setPending(true);
    const res = await send("PATCH", `resources/${item.id}/attempt`, body);
    setPending(false);
    setMessage(res.status === 200 ? { ok: true, text: done } : { ok: false, text: errorMessage(res) });
    if (res.status === 200) startTransition(() => router.refresh());
  }

  async function start() {
    setPending(true);
    const res = await send("POST", `resources/${item.id}/start`);
    setPending(false);
    if (res.status !== 200) return setMessage({ ok: false, text: errorMessage(res) });
    router.push("/home");
  }

  return (
    <div className="mt-8 space-y-4">
      <form onSubmit={(e) => save(e, "First step saved.")} className={`${card} p-5`}>
        <label htmlFor="next_step" className="block text-sm font-semibold">First step</label>
        <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
          <input id="next_step" name="next_step" maxLength={500} defaultValue={item.next_step ?? ""} placeholder="The smallest thing you can do first" className={`${field} h-10`} />
          <button disabled={pending} className={button}>Save</button>
        </div>
      </form>

      <form onSubmit={(e) => save(e, "Plan saved.")} className={`${card} p-5`}>
        <label htmlFor="planned_for" className="block text-sm font-semibold">Plan it</label>
        <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
          <input id="planned_for" name="planned_for" type="date" min={today} defaultValue={item.planned_for ?? ""} className={`${field} h-10`} />
          <button disabled={pending} className={button}>Plan it</button>
        </div>
      </form>

      <button type="button" onClick={start} disabled={pending} className="h-12 w-full cursor-pointer rounded-lg bg-lime text-sm font-semibold text-[#17201c] hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
        Start it
      </button>

      <p role="status" className={`text-sm ${message?.ok ? "text-muted" : "text-red-600 dark:text-red-400"}`}>{message?.text}</p>
    </div>
  );
}
