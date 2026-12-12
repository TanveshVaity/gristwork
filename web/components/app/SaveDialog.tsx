"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import SaveLinkForm from "@/components/app/SaveLinkForm";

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
          setOpened((n) => n + 1);
          dialog.current?.showModal();
        }}
        className="h-11 w-full cursor-pointer rounded-lg bg-[#f5f4f1] text-sm font-medium text-[#17201c] hover:brightness-95"
      >
        Save a link
      </button>
      <dialog ref={dialog} aria-labelledby="save-title" className="m-auto w-[min(34rem,calc(100%-2rem))] rounded-2xl border border-white/10 bg-side p-6 text-[#f5f4f1] backdrop:bg-black/60">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="save-title" className="text-lg font-semibold">Save a link</h2>
          <button type="button" onClick={close} aria-label="Close" className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>
        <SaveLinkForm key={opened} onSaved={close} />
      </dialog>
    </>
  );
}
