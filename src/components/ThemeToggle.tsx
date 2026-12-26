"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

const STORAGE_KEY = "notai-theme";
const listeners = new Set<() => void>();

function getThemeSnapshot(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
}

function getServerSnapshot(): Theme {
  return "dark";
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function toggleThemeValue() {
  if (typeof document === "undefined") return;
  const isDark = document.documentElement.classList.contains("dark");
  const next: Theme = isDark ? "light" : "dark";

  if (next === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }

  listeners.forEach((fn) => fn());
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useSyncExternalStore(
    subscribe,
    getThemeSnapshot,
    getServerSnapshot
  );

  return (
    <button
      type="button"
      onClick={toggleThemeValue}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-200 dark:border-white/15 dark:bg-[#171717] dark:text-zinc-200 dark:hover:bg-[#2a2a2a]"
    >
      {theme === "dark" ? (
        <>
          <Moon className="h-3.5 w-3.5 text-emerald-400" />
          {!compact && <span>Dark</span>}
        </>
      ) : (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-500" />
          {!compact && <span>Light</span>}
        </>
      )}
    </button>
  );
}
