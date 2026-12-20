export async function send(method: "POST" | "PATCH" | "DELETE", path: string, body?: object) {
  try {
    await fetch("/sanctum/csrf-cookie");
    const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? "";
    const res = await fetch(`/api/${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": decodeURIComponent(token),
      },
      body: JSON.stringify(body),
    });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (res.status === 401) window.location.assign("/login");
    return { status: res.status, data: res.status === 204 ? null : await res.json().catch(() => null) };
  } catch {
    return { status: 0, data: null };
  }
}

export const failed = "Something went wrong. Please try again.";

export function fieldError({ status, data }: Awaited<ReturnType<typeof send>>, field: string): string | null {
  return status === 422 ? (data?.errors?.[field]?.[0] ?? null) : null;
}

export function errorMessage({ status, data }: Awaited<ReturnType<typeof send>>): string {
  if (status === 429) return "Too many tries. Wait a minute and try again.";
  return (status === 409 || status === 422) && data?.message ? data.message : failed;
}
