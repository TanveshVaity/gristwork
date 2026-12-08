import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import UserMenu from "@/components/app/UserMenu";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { getCurrentUser } from "@/lib/dal";

const nav = [
  ["Home", "/home"],
  ["Up next", "/up-next"],
  ["Takeaways", "/takeaways"],
  ["Library", "/library"],
];

async function CurrentUser() {
  return <UserMenu {...await getCurrentUser()} />;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex flex-col gap-4 bg-side p-5 text-[#f5f4f1] md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-r md:border-white/10 md:pb-7">
        <Link href="/home" className="flex items-center gap-2 px-2.5 py-2 text-lg font-semibold">
          <Image src="/images/logo-mark-on-dark.svg" alt="" width={23} height={18} />
          Gristwork
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {nav.map(([label, href]) => (
              <li key={href}>
                {/* ponytail: Home is the only page, so it is always current. Use usePathname when a second one exists. */}
                <Link
                  href={href}
                  aria-current={href === "/home" ? "page" : undefined}
                  className="block rounded-lg px-2.5 py-2 text-white/85 hover:bg-white/5 aria-[current=page]:bg-white/10 aria-[current=page]:font-semibold aria-[current=page]:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 border-white/10 md:mt-auto md:border-t md:pt-4">
          <div className="min-w-0 flex-1">
            <Suspense fallback={<div className="h-13" />}>
              <CurrentUser />
            </Suspense>
          </div>
          <ThemeToggle className="hover:bg-white/10" />
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-6 py-10 md:px-12 md:py-14">{children}</main>
    </div>
  );
}
