"use client";
import { startTransition, useRef, useState, type FocusEvent } from "react";
import { useRouter } from "next/navigation";
import { errorMessage, send } from "@/lib/api";
import type { Item } from "@/lib/items";
import { card } from "@/lib/styles";

const field = "w-full rounded-lg border border-border bg-transparent px-3.5 text-sm outline-none placeholder:text-muted focus-visible:border-fg focus-visible:ring-2 focus-visible:ring-fg/30";
const error = "text-sm text-red-600 dark:text-red-400";

let saving: Promise<unknown> = Promise.resolve();

export default function ItemActions({ item, today }: { item: Item; today: string }) {
  const router = useRouter();
  const date = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function start() {
    setPending(true);
    await saving;
    const res = await send("POST", `resources/${item.id}/start`);
    setPending(false);
    if (res.status !== 200) return setMessage(errorMessage(res));
    router.push("/home");
  }

  async function plan() {
    setPending(true);
    const res = await send("PATCH", `resources/${item.id}/attempt`, { planned_for: date.current?.value || null });
    setPending(false);
    if (res.status !== 200) return setMessage(errorMessage(res));
    setMessage(null);
    setPlanning(false);
    startTransition(() => router.refresh());
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={start} disabled={pending} className="h-11 cursor-pointer rounded-lg bg-lime px-5 text-sm font-semibold text-[#17201c] hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
          Start it
        </button>
        <button type="button" onClick={() => setPlanning((open) => !open)} aria-expanded={planning} className="h-11 cursor-pointer rounded-lg border border-border px-4.5 text-sm font-semibold hover:bg-fg/5">
          Plan it
        </button>
        {planning && (
          <>
            <input ref={date} type="date" aria-label="Planned day" min={today} defaultValue={item.planned_for ?? ""} className={`${field} h-11 w-auto`} />
            <button type="button" onClick={plan} disabled={pending} className="h-11 cursor-pointer rounded-lg px-3 text-sm font-semibold hover:bg-fg/5 disabled:cursor-wait disabled:opacity-60">
              Save date
            </button>
          </>
        )}
      </div>
      {message && <p role="alert" className={`mt-2 ${error}`}>{message}</p>}
    </div>
  );
}

export function AutoSaveField({ path, name, label, hint, placeholder, value, multiline }: {
  path: string;
  name: string;
  label: string;
  hint?: string;
  placeholder: string;
  value: string | null;
  multiline?: boolean;
}) {
  const router = useRouter();
  const saved = useRef(value ?? "");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const next = e.currentTarget.value;
    if (next === saved.current) return;
    const request = send("PATCH", path, { [name]: next || null });
    saving = request;
    const res = await request;
    if (res.status !== 200 && res.status !== 204) return setStatus({ ok: false, text: errorMessage(res) });
    saved.current = next;
    setStatus({ ok: true, text: "Saved" });
    startTransition(() => router.refresh());
  }

  const props = {
    id: name,
    name,
    placeholder,
    defaultValue: value ?? "",
    onBlur: save,
    onChange: () => setStatus(null),
  };

  return (
    <div className={`${card} p-5`}>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        {label} {hint && <span className="font-normal text-muted">{hint}</span>}
      </label>
      {multiline ? (
        <textarea {...props} rows={4} maxLength={5000} className={`${field} block py-3`} />
      ) : (
        <input {...props} maxLength={500} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} className={`${field} h-11`} />
      )}
      <p role="status" className={status?.ok ? "mt-2 text-xs text-muted" : status ? `mt-2 ${error}` : ""}>{status?.text}</p>
    </div>
  );
}

export function RemoveItem({ id }: { id: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function remove() {
    if (!window.confirm("Remove this link?")) return;
    setPending(true);
    const res = await send("DELETE", `resources/${id}`);
    setPending(false);
    if (res.status !== 204) return setMessage(errorMessage(res));
    router.replace("/home");
  }

  return (
    <div className="px-2">
      <button type="button" onClick={remove} disabled={pending} className="cursor-pointer text-sm text-muted underline underline-offset-4 hover:text-fg disabled:cursor-wait">
        Remove
      </button>
      {message && <p role="alert" className={`mt-2 ${error}`}>{message}</p>}
    </div>
  );
}
