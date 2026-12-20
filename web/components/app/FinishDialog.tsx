"use client";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { errorMessage, fieldError, send } from "@/lib/api";
import type { ItemDetail } from "@/lib/items";
import { useNotice } from "@/components/app/SaveToast";

const MIN = 20;
const MAX = 2000;

function FinishForm({ item, close }: { item: ItemDetail; close: () => void }) {
  const router = useRouter();
  const notify = useNotice();
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [invalid, setInvalid] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const length = body.trim().length;
  const host = new URL(item.url).hostname.replace(/^www\./, "");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setInvalid(null);
    setMessage(null);
    const res = await send("POST", `resources/${item.id}/finish`, { body });
    setPending(false);

    if (res.status === 201) {
      close();
      notify("Takeaway saved");
      return router.push(`/takeaways/${res.data.takeaway.id}`);
    }
    const field = fieldError(res, "body");
    if (field) setInvalid(field);
    else setMessage(errorMessage(res));
  }

  return (
    <form onSubmit={onSubmit} aria-busy={pending} noValidate>
      <label htmlFor="takeaway-body" className="block text-sm font-semibold">What did you learn?</label>
      <textarea
        id="takeaway-body"
        name="body"
        rows={6}
        maxLength={MAX}
        value={body}
        readOnly={pending}
        onChange={(e) => setBody(e.target.value)}
        aria-invalid={Boolean(invalid)}
        aria-describedby="takeaway-hint"
        placeholder="Write it in your own words."
        className="mt-1.5 block w-full resize-y rounded-lg border border-border bg-bg px-3 py-3 text-sm outline-none placeholder:text-muted focus:border-fg focus:ring-3 focus:ring-fg/15"
      />
      <div id="takeaway-hint" className="mt-2 flex justify-between gap-3 text-[13px]">
        <p role="alert" className="text-red-600 dark:text-red-400">{invalid}</p>
        <p className="ml-auto shrink-0 text-muted">{length < MIN ? `${length} / at least ${MIN}` : `${length} / ${MAX}`}</p>
      </div>

      <div className="mt-4 rounded-lg border border-border bg-fg/5 p-3.5">
        <p className="text-xs tracking-wide text-muted uppercase">Source</p>
        <p className="mt-1 truncate text-sm font-semibold">{item.title}</p>
        <p className="truncate text-[13px] text-muted">{host}</p>
      </div>

      {message && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{message}</p>}

      <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
        <button type="button" onClick={close} className="h-11 cursor-pointer rounded-lg border border-border px-4 text-sm hover:bg-fg/5">
          Cancel
        </button>
        <button disabled={pending} className="h-11 cursor-pointer rounded-lg bg-lime px-4.5 text-sm font-semibold text-[#17201c] hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : "Save takeaway"}
        </button>
      </div>
    </form>
  );
}

export default function FinishDialog({ item }: { item: ItemDetail }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(0);
  const close = () => dialog.current?.close();

  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => {
          flushSync(() => setOpened((n) => n + 1));
          dialog.current?.showModal();
          dialog.current?.querySelector("textarea")?.focus();
        }}
        className="h-11 cursor-pointer rounded-lg bg-lime px-5 text-sm font-semibold text-[#17201c] hover:brightness-95"
      >
        Finish
      </button>
      <dialog ref={dialog} aria-labelledby="finish-title" className="m-auto w-[min(35rem,calc(100%-2rem))] rounded-2xl bg-card p-7 text-fg backdrop:bg-[#17201c]/70">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="finish-title" className="text-[22px] font-semibold tracking-tight">Finish and write your takeaway</h2>
          <button type="button" onClick={close} aria-label="Close" className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-fg/5">
            <X size={18} />
          </button>
        </div>
        <FinishForm key={opened} item={item} close={close} />
      </dialog>
    </div>
  );
}
