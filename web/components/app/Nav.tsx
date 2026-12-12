"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["Home", "/home"],
  ["Up next", "/up-next"],
  ["Takeaways", "/takeaways"],
  ["Library", "/library"],
];

export function NavLinks({ current }: { current?: string }) {
  return (
    <nav aria-label="Main">
      <ul className="flex flex-wrap gap-1 md:flex-col">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === current ? "page" : undefined}
              className="block rounded-lg px-2.5 py-2 text-white/85 hover:bg-white/5 aria-[current=page]:bg-white/10 aria-[current=page]:font-semibold aria-[current=page]:text-white"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Nav() {
  return <NavLinks current={usePathname()} />;
}
