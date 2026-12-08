"use client";
import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { postAuth } from "@/lib/auth";

const input =
  "h-10 w-full rounded-lg border border-border bg-bg px-3 text-sm outline-none placeholder:text-muted/70 focus-visible:border-fg focus-visible:ring-2 focus-visible:ring-fg/30";
const label = "mb-1.5 block text-sm font-semibold";
export const link = "border-b border-current font-medium";

export function AuthShell({
  title,
  sub,
  foot,
  children,
}: {
  title: string;
  sub: string;
  foot: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6 pb-16 pt-4">
      <Link href="/" aria-label="Gristwork" className="absolute left-8 top-4 flex items-center gap-2 font-semibold">
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <rect width="6.5" height="22" rx="2" fill="currentColor" />
          <rect x="8.25" width="6.5" height="22" rx="2" fill="currentColor" />
          <rect x="16.5" width="5.5" height="22" rx="2" fill="var(--lime)" />
        </svg>
        Gristwork
      </Link>
      <div className="w-full max-w-95">
        <h1 className="text-center text-[28px] font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-center text-sm text-muted">{sub}</p>
        <div className="mt-5 rounded-2xl border border-border bg-card p-5">{children}</div>
        <div className="mt-3 space-y-1 text-center text-sm text-muted">{foot}</div>
      </div>
    </main>
  );
}

export function Field({ name, label: l, ...p }: { name: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className={label}>{l}</label>
      <input id={name} name={name} className={input} {...p} />
    </div>
  );
}

export function PasswordField({
  aside,
  autoComplete,
  placeholder,
}: {
  aside?: ReactNode;
  autoComplete: string;
  placeholder: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor="password" className={label}>Password</label>
        {aside}
      </div>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          required
          minLength={8}
          maxLength={72}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={`${input} pr-11`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center text-muted hover:text-fg"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export function AuthForm({ path, submit, children }: { path: "login" | "register"; submit: string; children: ReactNode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setError(null);
    const message = await postAuth(path, Object.fromEntries(new FormData(form)));
    setError(message);
    setPending(false);
    if (!message) {
      // Next keeps this page alive after navigating away, so clear the typed password.
      form.reset();
      router.replace("/home");
    }
  }

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-3.5">
      {children}
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      <Submit pending={pending}>{submit}</Submit>
    </form>
  );
}

function Submit({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-6 block h-10 w-full cursor-pointer disabled:cursor-wait disabled:opacity-60 rounded-lg bg-lime text-sm font-semibold text-[#17201c] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg"
    >
      {children}
    </button>
  );
}

/** Shown when Google sign-in sends the browser back with ?error=google. */
function GoogleError() {
  if (useSearchParams().get("error") !== "google") return null;
  return (
    <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">
      Google sign-in failed. Try again or use your password.
    </p>
  );
}

export function GoogleButton() {
  return (
    <>
      <div className="my-3 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
      </div>
      <Suspense>
        <GoogleError />
      </Suspense>
      {/* A plain link: OAuth needs a full page navigation. */}
      <a
        href="/auth/google/redirect"
        className="flex h-10 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-border text-sm font-semibold hover:bg-fg/5"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
          <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </a>
    </>
  );
}
