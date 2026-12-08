"use client";

const toggleTheme = () => {
  const next = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", next);
  localStorage.theme = next ? "dark" : "light";
};

export default function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg ${className}`}
    >
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:inline">Switch to light mode</span>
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
  );
}
