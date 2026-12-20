"use client";
import { createContext, startTransition, use, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { errorMessage, send } from "@/lib/api";
import type { Item } from "@/lib/items";

const SaveToast = createContext<(item: Item) => void>(() => {});
const Notice = createContext<(text: string) => void>(() => {});

export const useSaved = () => use(SaveToast);

export const useNotice = () => use(Notice);

export default function SaveToastProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => setItem(null), 10_000);
    return () => clearTimeout(timer);
  }, [item]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  useLayoutEffect(() => () => setItem(null), []);

  function saved(next: Item) {
    setError(null);
    setItem(next);
    startTransition(() => router.refresh());
  }

  async function undo(id: number) {
    const res = await send("DELETE", `resources/${id}`);
    if (res.status !== 204) return setError(errorMessage(res));
    setItem(null);
    startTransition(() => router.refresh());
  }

  return (
    <SaveToast value={saved}>
      <Notice value={setNotice}>{children}</Notice>
      <div role="status" className="fixed inset-x-4 bottom-4 z-50 space-y-2 sm:left-auto sm:w-96">
        {notice && (
          <div className="rounded-xl border border-white/10 bg-side p-4 text-sm font-semibold text-[#f5f4f1] shadow-lg">{notice}</div>
        )}
        {item && (
          <div className="rounded-xl border border-white/10 bg-side p-4 text-sm text-[#f5f4f1] shadow-lg">
            <p className="font-semibold">{item.kind === "keep" ? "Saved to your Library" : "Saved to Up next"}</p>
            <p className="truncate text-white/65">{item.title}</p>
            {error && <p className="mt-1 text-red-400">{error}</p>}
            <div className="mt-2 flex gap-4 font-semibold">
              <button type="button" onClick={() => undo(item.id)} className="cursor-pointer text-lime">Undo</button>
              {item.kind === "learn" && (
                <Link href={`/items/${item.id}`} onClick={() => setItem(null)}>Open</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </SaveToast>
  );
}
