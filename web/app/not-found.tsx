import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-180 px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-muted">It may have been removed, or the link is wrong.</p>
      <Link href="/home" className="mt-6 inline-block border-b border-current text-sm font-semibold">
        Go to Home
      </Link>
    </main>
  );
}
