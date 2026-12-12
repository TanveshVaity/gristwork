import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import ItemActions from "@/components/app/ItemActions";
import { getItem } from "@/lib/dal";

export const metadata: Metadata = { title: "Item · Gristwork" };

const elsewhere = {
  active: "This one is active. Its active view is coming next.",
  finished: "You finished this one.",
  let_go: "You let this one go.",
};

async function ItemView({ params }: Pick<PageProps<"/items/[id]">, "params">) {
  const { id } = await params;
  const item = await getItem(id);
  await io();
  const today = new Intl.DateTimeFormat("en-CA").format(new Date());

  return (
    <>
      <p className="text-sm text-muted">{item.status === "up_next" ? "Up next" : item.source_name}</p>
      <h1 className="mt-1 text-[28px] font-medium tracking-tight wrap-break-word">{item.title}</h1>
      <a href={item.url} target="_blank" rel="noreferrer" className="mt-2 inline-block border-b border-current text-sm break-all">
        {item.url}
      </a>
      {item.status === "up_next" ? (
        <ItemActions key={item.id} item={item} today={today} />
      ) : (
        <p className="mt-8 text-sm text-muted">{item.status ? elsewhere[item.status] : "Saved to your Library."}</p>
      )}
    </>
  );
}

export default function ItemPage({ params }: PageProps<"/items/[id]">) {
  return (
    <div className="mx-auto max-w-180">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <ItemView params={params} />
      </Suspense>
    </div>
  );
}
