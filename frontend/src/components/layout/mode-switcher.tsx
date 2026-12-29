"use client";

import { GraduationCap, Code2 } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { APP_CONFIG } from "@/config/app";

export default function ModeSwitcher() {
  const mode = useAppStore((state) => state.mode);
  const setMode = useAppStore((state) => state.setMode);

  return (
    <div className="flex items-center rounded-xl bg-slate-100 p-1">
      <button
        type="button"
        aria-pressed={mode === "campus"}
        onClick={() => setMode("campus")}
        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
          mode === "campus"
            ? "bg-white text-primary shadow-sm"
            : "text-slate-500 hover:text-slate-900"
        }`}
      >
        <GraduationCap size={17} />
        {APP_CONFIG.modes.campus.label}
      </button>

      <button
        type="button"
        aria-pressed={mode === "developer"}
        onClick={() => setMode("developer")}
        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
          mode === "developer"
            ? "bg-white text-primary shadow-sm"
            : "text-slate-500 hover:text-slate-900"
        }`}
      >
        <Code2 size={17} />
        {APP_CONFIG.modes.developer.label}
      </button>
    </div>
  );
}
