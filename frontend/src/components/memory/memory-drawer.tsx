"use client";

import { Brain, X, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import MemoryManager from "./memory-manager";

export default function MemoryDrawer() {
  const memoryOpen = useAppStore(
    (state) => state.memoryOpen
  );

  const toggleMemory = useAppStore(
    (state) => state.toggleMemory
  );

  const mode = useAppStore((state) => state.mode);

  if (!memoryOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close memory drawer"
        onClick={toggleMemory}
        className="absolute inset-0 bg-slate-900/40"
      />

      <aside
        aria-label="Memory drawer"
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border p-5">
          <div className="flex items-center gap-3">
            <Brain className="text-primary" />

            <div>
              <h2 className="text-lg font-semibold">
                Your Memory
              </h2>

              <p className="text-xs text-muted">
                {mode === "campus"
                  ? "Campus & Events"
                  : "Dev Mode"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleMemory}
            aria-label="Close"
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <MemoryManager key={mode} />
        </div>

        <div className="flex items-center gap-2 border-t border-border p-5 text-xs text-muted">
          <ShieldCheck size={18} className="text-primary" />
          Local and database storage. You control your memory.
        </div>
      </aside>
    </div>
  );
}
