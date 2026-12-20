import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import FinishDialog from "@/components/app/FinishDialog";
import ItemActions, { AutoSaveField, RemoveItem } from "@/components/app/ItemActions";
import { getItem } from "@/lib/dal";
import { formatDay, type ItemDetail } from "@/lib/items";
import { card } from "@/lib/styles";

export const metadata: Metadata = { title: "Item · Gristwork" };

const elsewhere = {
  finished: "You finished this one.",
  let_go: "You let this one go.",
};

const statuses = { active: "Active", finished: "Finished", let_go: "Let go" };

const shortDate = (value: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(value));

function statusLabel({ status, planned_for }: ItemDetail) {
  if (!status) return "In Library";
  if (status !== "up_next") return statuses[status];
  return planned_for ? `Planned for ${formatDay(planned_for)}` : "Not planned yet";
}

function Sidebar({ item }: { item: ItemDetail }) {
  const details = [
    ["Status", statusLabel(item)],
    ["Type", item.kind === "learn" ? "Learn this" : "Keep for later"],
    ["Slots", `${item.slots_free} free`],
  ];
  const timeline = [
    ["Saved", item.created_at],
    ...(item.started_at ? [["Started", item.started_at]] : []),
  ];

  return (
    <aside className="space-y-4">
      <section className={`${card} p-5`}>
        <h2 className="text-sm font-semibold">Details</h2>
        <dl className="mt-3 space-y-2 text-sm">
          {details.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-3">
              <dt className="text-muted">{term}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="text-sm font-semibold">Timeline</h2>
        <ol className="mt-3 space-y-2 text-[13px]">
          {timeline.map(([event, at]) => (
            <li key={event} className="flex items-center gap-3">
              <span aria-hidden="true" className="size-2.5 rounded-full border border-fg/60 bg-lime" />
              {event}
              <time dateTime={at} className="ml-auto text-muted">{shortDate(at)}</time>
            </li>
          ))}
        </ol>
      </section>

      {(!item.status || item.status === "up_next") && <RemoveItem id={item.id} />}
    </aside>
  );
}

async function ItemView({ params }: Pick<PageProps<"/items/[id]">, "params">) {
  const { id } = await params;
  const item = await getItem(id);
  await io();
  const today = new Intl.DateTimeFormat("en-CA").format(new Date());
  const upNext = item.status === "up_next";
  const host = new URL(item.url).hostname.replace(/^www\./, "");

  return (
    <div key={item.id}>
      <Link href="/home" className="text-sm text-muted hover:text-fg">← {upNext ? "Up next" : "Home"}</Link>
      <h1 className="mt-4 text-[30px] font-medium tracking-tight wrap-break-word">{item.title}</h1>
      <p className="mt-1 text-sm text-muted">{host}</p>

      {upNext && <ItemActions item={item} today={today} />}
      {item.status === "active" && <FinishDialog item={item} />}
      {(item.status === "finished" || item.status === "let_go") && <p className="mt-8 text-sm text-muted">{elsewhere[item.status]}</p>}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16.25rem]">
        <div className="space-y-4">
          <div className={`${card} flex flex-col gap-4 p-4 sm:flex-row`}>
            {item.thumbnail_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.thumbnail_url} alt="" referrerPolicy="no-referrer" className="h-28 w-full shrink-0 rounded-lg bg-fg/5 object-cover sm:w-42" />
            ) : (
              <div aria-hidden="true" className="h-28 w-full shrink-0 rounded-lg bg-fg/5 sm:w-42" />
            )}
            <div className="flex min-w-0 flex-col items-start justify-between gap-3">
              <div className="w-full">
                <p className="text-xs tracking-wide text-muted uppercase">{item.source_name ?? host}</p>
                {item.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted wrap-break-word">{item.description}</p>}
              </div>
              <a href={item.url} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">
                Open link ↗
              </a>
            </div>
          </div>

          {upNext && (
            <AutoSaveField path={`resources/${item.id}/attempt`} name="next_step" label="First step" hint="(optional)" placeholder="The smallest thing you can do first" value={item.next_step} />
          )}
          <AutoSaveField path={`resources/${item.id}`} name="note" label="Notes" placeholder="Anything worth keeping. Only you see this." value={item.note} multiline />
        </div>

        <Sidebar item={item} />
      </div>
    </div>
  );
}

export default function ItemPage({ params }: PageProps<"/items/[id]">) {
  return (
    <div className="mx-auto max-w-236">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <ItemView params={params} />
      </Suspense>
    </div>
  );
}
