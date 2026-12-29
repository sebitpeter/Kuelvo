"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  CalendarDays,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import { useAppStore } from "@/store/app-store";

import {
  getDaysRemaining,
  getDeadlineStatus,
  getDeadlineLabel,
} from "@/lib/deadlines";

export default function SmartNudges() {
  const mode = useAppStore((state) => state.mode);
  const memories = useAppStore((state) => state.memories);
  const setActiveTab = useAppStore((state) => state.setActiveTab);

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 60000);

    return () => window.clearInterval(timer);
  }, []);

  const deadlines = memories
    .filter(
      (memory) =>
        memory.mode === mode &&
        memory.type === "deadline" &&
        memory.dueDate
    )
    .map((memory) => ({
      ...memory,
      days: getDaysRemaining(memory.dueDate!, now),
    }))
    .filter(
      (memory) =>
        Number.isFinite(memory.days) &&
        memory.days <= 7
    )
    .sort((a, b) => a.days - b.days);

  if (deadlines.length === 0) return null;

  return (
    <section className="mb-6 rounded-2xl border border-border bg-white p-4 md:p-5">

      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-light p-3 text-primary">
            <BellRing size={20} />
          </div>

          <div>
            <h2 className="font-semibold">
              Smart Nudges
            </h2>

            <p className="text-xs text-muted">
              Stay ahead of your deadlines.
            </p>
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
          {deadlines.length}
        </span>
      </div>

      <div className="space-y-3">
        {deadlines.slice(0, 4).map((deadline) => {
          const status = getDeadlineStatus(deadline.days);

          const critical =
            status === "overdue" ||
            status === "today";

          const urgent = status === "urgent";

          const Icon = critical
            ? AlertCircle
            : CalendarDays;

          return (
            <article
              key={deadline.id}
              className={`flex items-start gap-3 rounded-xl border p-3 ${
                critical
                  ? "border-red-200 bg-red-50"
                  : urgent
                  ? "border-amber-200 bg-amber-50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <Icon
                size={19}
                className={`mt-1 shrink-0 ${
                  critical
                    ? "text-red-600"
                    : urgent
                    ? "text-amber-600"
                    : "text-primary"
                }`}
              />

              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold">
                  {deadline.title}
                </p>

                <p className="mt-1 break-words text-xs text-slate-600">
                  {deadline.content}
                </p>

                <p className={`mt-2 text-xs font-semibold ${
                  critical
                    ? "text-red-600"
                    : urgent
                    ? "text-amber-700"
                    : "text-primary"
                }`}>
                  {getDeadlineLabel(deadline.days)}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setActiveTab("memory")}
        className="mt-4 flex items-center gap-2 text-sm font-medium text-primary"
      >
        Manage deadlines
        <ArrowRight size={16} />
      </button>

    </section>
  );
}
