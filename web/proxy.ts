import { NextResponse, type NextRequest } from "next/server";

const api = process.env.API_URL ?? "http://localhost:8000";

// Signed-in users are redirected away from login/signup before the page is sent.
export async function proxy(request: NextRequest) {
  const cookie = request.headers.get("cookie");
  if (!cookie) return;

  try {
    const res = await fetch(`${api}/api/user`, {
      // Sanctum reads the session only for requests that name the frontend.
      headers: { cookie, accept: "application/json", referer: request.nextUrl.origin },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) return NextResponse.redirect(new URL("/home", request.url));
  } catch (error) {
    // Fail open: the form still renders, and submitting it reports its own error.
    console.error("Auth check failed, could not reach the API:", error);
  }
}

export const config = { matcher: ["/login", "/signup"] };
