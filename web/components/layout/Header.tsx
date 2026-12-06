"use client";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const ease =
  "transition-[height,opacity,background-color] duration-150 motion-reduce:transition-none";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const fills = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      fills.current.forEach((el, i) => {
        if (!el) return;
        el.style.transform = `scaleX(${Math.min(Math.max(p * 3 - i, 0), 1)})`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.theme = next ? "dark" : "light";
    setDark(next);
  };

  const link = "text-sm hover:opacity-70";

  return (
    <header
      className={`sticky top-0 z-50 border-b border-border ${ease} ${
        scrolled
          ? "h-14 bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] backdrop-blur-[12px]"
          : "h-[72px] bg-bg"
      }`}
    >
      <div className="relative mx-auto flex h-full max-w-[1080px] items-center justify-between px-8">
        <a
          href="#"
          className="flex items-center gap-2 font-semibold"
          aria-label="Gristwork"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <rect x="0" width="6.5" height="22" rx="2" fill="currentColor" />
            <rect x="8.25" width="6.5" height="22" rx="2" fill="currentColor" />
            <rect x="16.5" width="5.5" height="22" rx="2" fill="var(--lime)" />
          </svg>
          <span
            className={`overflow-hidden whitespace-nowrap transition-[opacity,max-width] duration-150 motion-reduce:transition-none ${
              scrolled ? "max-w-0 opacity-0" : "max-w-[120px] opacity-100"
            }`}
          >
            Gristwork
          </span>
        </a>

        <nav className="flex items-center gap-2 sm:gap-4">
          <a href="#how" className={`${link} hidden sm:block`}>
            How it works
          </a>
          <a href="#" className={`${link} hidden sm:block`}>
            Log in
          </a>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-fg/10"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8" />
              <path
                d="M12 4a8 8 0 0 0 0 16z"
                fill="currentColor"
                className="dark:hidden"
              />
              <path
                d="M12 4a8 8 0 0 1 0 16z"
                fill="currentColor"
                className="hidden dark:block"
              />
            </svg>
          </button>
          <a
            href="#"
            className={`flex items-center rounded-lg bg-btn-bg px-4 text-sm font-semibold text-btn-fg transition-[height] duration-150 motion-reduce:transition-none ${
              scrolled ? "h-10" : "h-11"
            }`}
          >
            Sign up
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-fg/10 sm:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b border-border bg-bg px-8 sm:hidden"
        >
          {[
            ["How it works", "#how"],
            ["Log in", "#"],
          ].map(([t, h]) => (
            <a
              key={t}
              href={h}
              onClick={() => setOpen(false)}
              className="flex h-12 items-center text-sm"
            >
              {t}
            </a>
          ))}
        </div>
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 flex gap-1 transition-opacity duration-150 motion-reduce:transition-none ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-[3px] flex-1 overflow-hidden rounded-full bg-border"
          >
            <div
              ref={(el) => {
                fills.current[i] = el;
              }}
              className={`h-full origin-left ${i === 2 ? "bg-lime" : "bg-fg"}`}
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        ))}
      </div>
    </header>
  );
}
