"use client";

import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

const STORAGE_KEY = "vss-theme";

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        setTheme(stored);
      } else {
        // Check system preference on first load
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setTheme(prefersDark ? "dark" : "light");
      }
    } catch {
      // Ignore storage access issues.
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage access issues.
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "light" ? "Prebaci na tamnu temu" : "Prebaci na svetlu temu"}
      className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full text-black/75 transition hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-current dark:text-white/85 dark:hover:bg-white/15 dark:hover:text-white ${
        className ?? ""
      }`}
    >
      {theme === "light" ? (
        <FiMoon className="h-5 w-5" aria-hidden />
      ) : (
        <FiSun className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}
