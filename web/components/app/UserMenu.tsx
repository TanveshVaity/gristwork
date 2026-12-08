"use client";
import { useState } from "react";
import { postAuth } from "@/lib/auth";

export default function UserMenu({ name }: { name: string }) {
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    const message = await postAuth("logout", {});
    setError(message);
    // A full page load drops everything the router cached for this user.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (!message) window.location.assign("/login");
  }

  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-2 py-2.5 hover:bg-white/5 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="truncate text-sm font-semibold">{name}</span>
      </summary>
      <div className="absolute inset-x-0 bottom-full z-10 mb-1 rounded-lg border border-white/10 bg-side p-1 max-md:top-full max-md:bottom-auto max-md:mt-1">
        <button type="button" onClick={logout} className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm hover:bg-white/10">
          Log out
        </button>
        {error && <p role="alert" className="px-3 py-2 text-xs text-red-400">{error}</p>}
      </div>
    </details>
  );
}
