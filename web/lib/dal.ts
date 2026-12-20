import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Item, ItemDetail, Takeaway } from "@/lib/items";

const api = process.env.API_URL ?? "http://localhost:8000";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${api}/api/${path}`, {
    headers: {
      cookie: (await cookies()).toString(),
      accept: "application/json",
      referer: `http://${(await headers()).get("host")}`,
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 401) redirect("/login");
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Could not load /api/${path}: ${res.status}`);

  return res.json();
}

export async function getCurrentUser() {
  "use cache: private";

  const { name } = await get<{ name: string }>("user");
  return { name };
}

export const getHome = () => get<{ active: Item[]; up_next: Item[] }>("home");

export async function getTakeaway(id: string) {
  if (!/^\d{1,18}$/.test(id)) notFound();
  return get<Takeaway>(`takeaways/${id}`);
}

export async function getItem(id: string) {
  if (!/^\d{1,18}$/.test(id)) notFound();
  return get<ItemDetail>(`resources/${id}`);
}
