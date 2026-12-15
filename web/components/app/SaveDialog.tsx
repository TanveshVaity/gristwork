"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { X } from "lucide-react";
import { useSaveLink } from "@/components/app/SaveLinkForm";

const kinds = [
  ["learn", "Learn this", "Goes to your inbox. Plan it, start it, write your takeaway."],
  ["keep", "Keep for later", "Goes to your Library. No plans, no reminders."],
];

function DialogForm({ close }: { close: () => void }) {
  const { onSubmit, pending, invalid, errorId, message } = useSaveLink(close);

  return (
    <form onSubmit={onSubmit} aria-busy={pending} noValidate>
      <label htmlFor="save-url" className="block text-sm font-semibold">Link</label>
      <input
        id="save-url"
        name="url"
        type="text"
        inputMode="url"
        autoComplete="off"
        readOnly={pending}
        aria-invalid={invalid}
        aria-describedby={errorId}
        placeholder="https://"
        className="mt-1.5 h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm outline-none placeholder:text-muted focus:border-fg focus:ring-3 focus:ring-fg/15"
      />
      {message}
      <p className="mt-3 text-[13px] text-muted">Paste any link. We&apos;ll fetch its title for you.</p>

      <fieldset className="mt-5">
        <legend className="mb-2.5 text-sm font-semibold">What is it for?</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {kinds.map(([value, title, text]) => (
            <label key={value} className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-checked:border-fg has-checked:bg-lime-soft has-checked:ring-1 has-checked:ring-fg">
              <input type="radio" name="kind" value={value} defaultChecked={value === "learn"} className="mt-1 size-3 shrink-0" />
              <span>
                <span className="block text-[15px] font-semibold">{title}</span>
                <span className="mt-0.5 block text-[13px] text-muted">{text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
        <button type="button" onClick={close} className="h-11 cursor-pointer rounded-lg border border-border px-4 text-sm hover:bg-fg/5">
          Cancel
        </button>
        <button disabled={pending} className="h-11 cursor-pointer rounded-lg bg-lime px-4.5 text-sm font-semibold text-[#17201c] hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

export default function SaveDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(0);
  const close = () => dialog.current?.close();

  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          flushSync(() => setOpened((n) => n + 1));
          dialog.current?.showModal();
          dialog.current?.querySelector<HTMLInputElement>("[name=url]")?.focus();
        }}
        className="h-11 w-full cursor-pointer rounded-lg bg-[#f5f4f1] text-sm font-medium text-[#17201c] hover:brightness-95"
      >
        Save a link
      </button>
      <dialog ref={dialog} aria-labelledby="save-title" className="m-auto w-[min(35rem,calc(100%-2rem))] rounded-2xl bg-card p-7 text-fg backdrop:bg-[#17201c]/70">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="save-title" className="text-[22px] font-semibold tracking-tight">Save a link</h2>
          <button type="button" onClick={close} aria-label="Close" className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-fg/5">
            <X size={18} />
          </button>
        </div>
        <DialogForm key={opened} close={close} />
      </dialog>
    </>
  );
}
