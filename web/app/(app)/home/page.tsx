import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import EmptyHomeFlag from "@/components/app/EmptyHomeFlag";
import SaveLinkForm from "@/components/app/SaveLinkForm";
import { getCurrentUser, getHome } from "@/lib/dal";
import { formatDay, type Item } from "@/lib/items";
import { card } from "@/lib/styles";

export const metadata: Metadata = { title: "Home · Gristwork" };

const steps = [
  ["Save a link", "Anything you want to learn."],
  ["Plan it or start it", "Only 3 things active at once, so they get finished."],
  ["Finish and write a takeaway", "One line is enough. Share it if you want."],
];

const empty = "rounded-xl border border-dashed border-border p-4.5 text-sm text-muted";

async function Greeting() {
  const { name } = await getCurrentUser();
  await io();
  const today = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <>
      <p className="text-sm text-muted">{today}</p>
      <h1 className="mt-1 text-[32px] font-medium tracking-tight">Welcome, {name.split(" ")[0]}</h1>
    </>
  );
}

function Row({ item, detail }: { item: Item; detail: string }) {
  return (
    <Link href={`/items/${item.id}`} className={`${card} block p-4.5 hover:border-muted`}>
      <span className="block truncate font-semibold">{item.title}</span>
      <span className="block truncate text-sm text-muted">{[item.source_name, detail].filter(Boolean).join(" · ")}</span>
    </Link>
  );
}

function EmptyHome() {
  return (
    <div>
      <EmptyHomeFlag />
      <section className="mt-8 rounded-2xl bg-side p-8 text-[#f5f4f1]">
        <h2 className="text-2xl font-semibold tracking-tight">Paste a link to something you want to learn</h2>
        <p className="mt-3 mb-4 text-white/65">An article, a doc page, a video, a chapter. You&apos;ll plan it or start it next.</p>
        <SaveLinkForm />
      </section>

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

async function Board() {
  const { active, up_next } = await getHome();
  if (!active.length && !up_next.length) return <EmptyHome />;

  return (
    <>
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Active</h2>
          <span className="text-sm text-muted">{active.length} of 3 slots used</span>
        </div>
        <ul className="space-y-2">
          {[0, 1, 2].map((slot) => (
            <li key={slot}>
              {active[slot] ? (
                <Row item={active[slot]} detail={active[slot].next_step ?? ""} />
              ) : (
                <p className={empty}>Slot {slot + 1} · free</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Up next</h2>
        {up_next.length ? (
          <ul className="space-y-2">
            {up_next.map((item) => (
              <li key={item.id}>
                <Row item={item} detail={item.planned_for ? `Planned for ${formatDay(item.planned_for)}` : "Not planned"} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={empty}>Things you plan show up here, with the day you picked.</p>
        )}
      </section>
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
      <Suspense>
        <Board />
      </Suspense>
    </div>
  );
}
