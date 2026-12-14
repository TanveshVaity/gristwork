"use client";
import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div role="alert" className="mx-auto max-w-180 px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">Please try again in a moment.</p>
      <button type="button" onClick={retry} className="mt-6 h-10 cursor-pointer rounded-lg border border-border px-4 text-sm font-semibold hover:bg-fg/5">
        Try again
      </button>
    </div>
  );
}
