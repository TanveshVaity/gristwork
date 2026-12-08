import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const api = process.env.API_URL ?? "http://localhost:8000";

/** The signed-in user, or a redirect to /login. Every page that shows user data calls this. */
export async function getCurrentUser() {
  "use cache: private";

  const res = await fetch(`${api}/api/user`, {
    headers: {
      cookie: (await cookies()).toString(),
      accept: "application/json",
      // Sanctum reads the session only for requests that name the frontend.
      referer: `http://${(await headers()).get("host")}`,
    },
    signal: AbortSignal.timeout(3000),
  });
  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error(`Could not load the user: ${res.status}`);

  const { name } = (await res.json()) as { name: string };
  return { name };
}
