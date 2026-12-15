"use client";
import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { errorMessage, send } from "@/lib/api";
import type { Item } from "@/lib/items";
import { useSaved } from "@/components/app/SaveToast";

export function useSaveLink(onSaved?: () => void) {
  const saved = useSaved();
  const errorId = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existing, setExisting] = useState<Item | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const body = Object.fromEntries(new FormData(form, submitter));
    setPending(true);
    setError(null);
    setExisting(null);
    const res = await send("POST", "resources", { kind: "learn", ...body });
    setPending(false);

    if (res.status === 201) {
      form.reset();
      onSaved?.();
      saved(res.data);
    } else if (res.status === 409) {
      setExisting(res.data);
    } else {
      setError(errorMessage(res));
    }
  }

  const message = (
    <p id={errorId} role="alert" className="text-sm">
      {error && <span className="mt-3 block text-red-600 dark:text-red-400">{error}</span>}
      {existing && (
        <span className="mt-3 block text-red-600 dark:text-red-400">
          You already saved this:{" "}
          <Link href={`/items/${existing.id}`} onClick={onSaved} className="border-b border-current">{existing.title}</Link>
        </span>
      )}
    </p>
  );

  return { onSubmit, pending, invalid: Boolean(error), errorId, message };
}

export default function SaveLinkForm() {
  const { onSubmit, pending, invalid, errorId, message } = useSaveLink();

  return (
    <form onSubmit={onSubmit} aria-busy={pending} noValidate>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          name="url"
          type="text"
          inputMode="url"
          autoComplete="off"
          readOnly={pending}
          aria-label="Link to something you want to learn"
          aria-invalid={invalid}
          aria-describedby={errorId}
          placeholder="https://"
          className="h-12 min-w-0 rounded-lg bg-[#f5f4f1] px-4 text-[#17201c] outline-none placeholder:text-[#5e625f] focus:ring-3 focus:ring-white/30 sm:flex-1"
        />
        <button name="kind" value="learn" disabled={pending} className="h-12 cursor-pointer rounded-lg bg-lime px-5 text-sm font-semibold text-[#17201c] hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving…" : "Learn this"}
        </button>
      </div>
      <div className="dark">{message}</div>
      <p className="mt-4 text-sm text-white/65">
        Want to keep a tool instead?{" "}
        <button name="kind" value="keep" disabled={pending} className="cursor-pointer border-b border-current text-white">
          Save it to your Library
        </button>
      </p>
    </form>
  );
}
