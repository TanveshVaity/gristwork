import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { getCurrentUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Home · Gristwork" };

const steps = [
  ["Save a link", "Anything you want to learn."],
  ["Plan it or start it", "Only 3 things active at once, so they get finished."],
  ["Finish and write a takeaway", "One line is enough. Share it if you want."],
];

async function Greeting() {
  const { name } = await getCurrentUser();
  await io();
  // ponytail: the date follows the server's time zone. Format it in the browser once users report the wrong day.
  const today = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <>
      <p className="text-sm text-muted">{today}</p>
      <h1 className="mt-1 text-[32px] font-medium tracking-tight">Welcome, {name.split(" ")[0]}</h1>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-180">
      <header className="min-h-17">
        <Suspense>
          <Greeting />
        </Suspense>
      </header>

      <div className="mt-8">
        <section className="rounded-2xl bg-side p-8 text-[#f5f4f1]">
          <h2 className="text-2xl font-semibold tracking-tight">Paste a link to something you want to learn</h2>
          <p className="mt-3 text-white/65">An article, a doc page, a video, a chapter. You&apos;ll plan it or start it next.</p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="url"
              aria-label="Link to something you want to learn"
              placeholder="https://"
              className="h-12 min-w-0 rounded-lg bg-[#f5f4f1] px-4 text-[#17201c] outline-none placeholder:text-[#5e625f] focus:ring-3 focus:ring-white/30 sm:flex-1"
            />
            <button type="button" className="h-12 cursor-pointer rounded-lg bg-lime px-5 text-sm font-semibold text-[#17201c] hover:brightness-95">
              Learn this
            </button>
          </div>
          <p className="mt-4 text-sm text-white/65">
            Want to keep a tool instead?{" "}
            <Link href="/library" className="border-b border-current text-white">Save it to your Library</Link>
          </p>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-[15px] font-semibold">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="flex gap-3">
              <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${i === 0 ? "bg-btn-bg text-btn-fg" : "bg-fg/10"}`}>
                {i + 1}
              </span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-0.5 text-[13px] text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
