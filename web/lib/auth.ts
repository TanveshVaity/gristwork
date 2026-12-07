/** POST to the Laravel API with Sanctum's CSRF token. Returns an error message, or null on success. */
export async function postAuth(path: string, body: object): Promise<string | null> {
  try {
    await fetch("/sanctum/csrf-cookie");
    const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? "";
    const res = await fetch(`/api/${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": decodeURIComponent(token),
      },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    if (res.status === 422 || res.status === 429) return (await res.json()).message;
  } catch {}
  return "Something went wrong. Please try again.";
}
