"use client";

import { Brain, LogIn } from "lucide-react";
import Logo from "./logo";
import ModeSwitcher from "./mode-switcher";
import { useAppStore } from "@/store/app-store";

export default function Header() {
  const toggleMemory = useAppStore(
    (state) => state.toggleMemory
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">

        <Logo />

        <div className="hidden md:block">
          <ModeSwitcher />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMemory}
            title="Open memory"
            aria-label="Toggle memory drawer"
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-slate-50"
          >
            <Brain size={18} />
            <span className="hidden sm:inline">
              Memory
            </span>
          </button>

          <button
            type="button"
            disabled
            title="Authentication coming soon"
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            <LogIn size={17} />
            Sign In
          </button>
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <ModeSwitcher />
      </div>
    </header>
  );
}
