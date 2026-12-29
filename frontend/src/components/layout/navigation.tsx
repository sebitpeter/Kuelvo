"use client";

import {
  MessageSquare,
  LayoutDashboard,
  Brain,
} from "lucide-react";

import { useAppStore } from "@/store/app-store";
import type { AppTab } from "@/types";

const navigation = [
  {
    id: "chat",
    label: "Chat & Agent",
    icon: MessageSquare,
  },
  {
    id: "workspace",
    label: "Workspace",
    icon: LayoutDashboard,
  },
  {
    id: "memory",
    label: "Memory & Files",
    icon: Brain,
  },
] as const;

export default function Navigation() {
  const activeTab = useAppStore(
    (state) => state.activeTab
  );

  const setActiveTab = useAppStore(
    (state) => state.setActiveTab
  );

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-border bg-white p-2 md:static md:w-60 md:shrink-0 md:flex-col md:justify-start md:gap-2 md:border-r md:border-t-0 md:p-4"
    >
      <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wider text-muted md:block">
        Workspace
      </p>

      {navigation.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() =>
              setActiveTab(item.id as AppTab)
            }
            className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-xl px-3 py-3 text-xs font-medium transition md:flex-none md:flex-row md:justify-start md:gap-3 md:text-sm ${
              active
                ? "bg-primary-light text-primary"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <Icon size={20} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
