import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getTakeaway } from "@/lib/dal";
import { card } from "@/lib/styles";

export const metadata: Metadata = { title: "Takeaway · Gristwork" };

async function TakeawayView({ params }: Pick<PageProps<"/takeaways/[id]">, "params">) {
  const { id } = await params;
  const takeaway = await getTakeaway(id);
  const finished = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(takeaway.finished_at));

  return (
    <>
      <Link href="/home" className="text-sm text-muted hover:text-fg">← Home</Link>
      <h1 className="mt-4 text-sm font-semibold text-muted">Your takeaway</h1>
      <p className="mt-2 text-[22px] leading-relaxed whitespace-pre-wrap wrap-break-word">{takeaway.body}</p>

      <section className={`${card} mt-8 p-5`}>
        <h2 className="text-xs tracking-wide text-muted uppercase">Source</h2>
        <p className="mt-2 font-semibold wrap-break-word">{takeaway.source_title}</p>
        {takeaway.source_host && <p className="text-sm text-muted">{takeaway.source_host}</p>}
        <a href={takeaway.source_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm underline underline-offset-4">
          Open link ↗
        </a>
        <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted">Finished {finished}</p>
      </section>
    </>
  );
}

export default function TakeawayPage({ params }: PageProps<"/takeaways/[id]">) {
  return (
    <div className="mx-auto max-w-180">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <TakeawayView params={params} />
      </Suspense>
    </div>
  );
}
