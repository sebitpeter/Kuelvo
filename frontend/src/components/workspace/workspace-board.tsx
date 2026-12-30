"use client";

import { useRef, useState } from "react";

import {
  Plus,
  Trash2,
  LayoutDashboard,
  Pencil,
  Database,
  HardDrive,
  CalendarDays,
  RefreshCw,
  LoaderCircle,
  X
} from "lucide-react";

import { useAppStore } from "@/store/app-store";
import { taskSync } from "@/services/api/task-sync";

import type { Task } from "@/types";

const columns = [
  { id: "todo", label: "To Do" },
  { id: "in-progress", label: "In Progress" },
  { id: "done", label: "Completed" }
] as const;

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700"
};

export default function WorkspaceBoard() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] =
    useState<Task["priority"]>("medium");

  const [dueDate, setDueDate] = useState("");
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [showDetails, setShowDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const operationLock = useRef(false);

  const mode = useAppStore((state) => state.mode);
  const tasks = useAppStore((state) => state.tasks);

  const currentTasks = tasks.filter(
    (task) => task.mode === mode
  );

  const completed = currentTasks.filter(
    (task) => task.status === "done"
  ).length;

  const databaseCount = currentTasks.filter(
    (task) => task.source === "server"
  ).length;

  const localCount = currentTasks.length - databaseCount;

  const progress = currentTasks.length
    ? Math.round(completed / currentTasks.length * 100)
    : 0;

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setEditingId(null);
    setShowDetails(false);
  }

  async function runOperation(
    operation: () => Promise<void>
  ) {
    if (operationLock.current) return;

    operationLock.current = true;
    setBusy(true);
    setError("");

    try {
      await operation();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete the task operation."
      );
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function saveTask() {
    if (!title.trim()) return;

    await runOperation(async () => {
      const values = {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueDate: dueDate
          ? new Date(dueDate).toISOString()
          : null
      };

      if (editingId) {
        const existing = useAppStore
          .getState()
          .tasks.find((task) => task.id === editingId);

        if (!existing || existing.mode !== mode) {
          throw new Error(
            "This task is not available in the current workspace."
          );
        }

        if (existing.source === "server") {
          await taskSync.update(editingId, values);
        } else {
          useAppStore.getState().updateTask(editingId, {
            title: values.title,
            description: values.description ?? undefined,
            priority,
            dueDate: dueDate || undefined
          });
        }
      } else {
        await taskSync.create({
          ...values,
          mode,
          status: "todo"
        });
      }

      resetForm();
    });
  }

  function editTask(task: Task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setDueDate(task.dueDate?.slice(0, 10) ?? "");
    setShowDetails(true);
    setError("");
  }

  async function changeStatus(
    task: Task,
    status: Task["status"]
  ) {
    if (task.status === status) return;

    await runOperation(async () => {
      if (task.source === "server") {
        await taskSync.update(task.id, { status });
      } else {
        useAppStore.getState().updateTask(
          task.id,
          { status }
        );
      }
    });
  }

  async function removeTask(task: Task) {
    if (operationLock.current) return;

    if (!window.confirm(`Delete "${task.title}"?`)) {
      return;
    }

    await runOperation(async () => {
      if (task.source === "server") {
        await taskSync.remove(task.id);
      } else {
        useAppStore.getState().deleteTask(task.id);
      }

      if (editingId === task.id) {
        resetForm();
      }
    });
  }

  async function refreshTasks() {
    await runOperation(async () => {
      await taskSync.refresh();
    });
  }

  return (
    <section className="space-y-6">

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            Workspace
          </h1>

          <p className="mt-2 text-sm text-muted">
            {mode === "campus"
              ? "Manage your events and academic activities."
              : "Manage bugs and development tasks."}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void refreshTasks()}
          className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={busy ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total tasks", value: currentTasks.length },
          { label: "Completed", value: completed },
          { label: "Database", value: databaseCount },
          { label: "Local", value: localCount }
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border bg-white p-4"
          >
            <p className="text-xs text-muted">
              {item.label}
            </p>
            <p className="mt-1 text-2xl font-bold">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-white p-4">
        <div className="mb-2 flex justify-between text-sm">
          <span>Overall progress</span>
          <span className="font-medium text-primary">
            {progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void saveTask();
        }}
        className="space-y-3 rounded-xl border border-border bg-white p-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            {editingId ? "Edit task" : "Create a task"}
          </h2>

          {editingId && (
            <button
              type="button"
              disabled={busy}
              onClick={resetForm}
              aria-label="Cancel editing"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={title}
            maxLength={200}
            disabled={busy}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a new task..."
            aria-label="Task title"
            className="min-w-0 flex-1 rounded-xl border border-border px-4 py-3 text-sm"
          />

          <button
            type="submit"
            disabled={busy || !title.trim()}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-white disabled:opacity-40"
          >
            {busy ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Plus size={18} />
            )}

            {editingId ? "Save" : "Add"}
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs font-medium text-primary"
        >
          {showDetails ? "Hide details" : "Add details"}
        </button>

        {showDetails && (
          <div className="space-y-3">

            <textarea
              value={description}
              maxLength={10000}
              disabled={busy}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Task description..."
              aria-label="Task description"
              rows={3}
              className="w-full rounded-xl border border-border p-3 text-sm"
            />

            <div className="grid gap-3 sm:grid-cols-2">

              <label className="space-y-1 text-xs">
                <span>Priority</span>

                <select
                  value={priority}
                  disabled={busy}
                  onChange={(event) =>
                    setPriority(
                      event.target.value as Task["priority"]
                    )
                  }
                  className="w-full rounded-lg border border-border bg-white p-3 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span>Due date</span>

                <input
                  type="date"
                  value={dueDate}
                  disabled={busy}
                  onChange={(event) =>
                    setDueDate(event.target.value)
                  }
                  className="w-full rounded-lg border border-border bg-white p-3 text-sm"
                />
              </label>

            </div>
          </div>
        )}
      </form>

      <div className="grid gap-4 lg:grid-cols-3">

        {columns.map((column) => {
          const items = currentTasks.filter(
            (task) => task.status === column.id
          );

          return (
            <div
              key={column.id}
              className="rounded-2xl bg-slate-100 p-3"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold">
                  {column.label}
                </h2>

                <span className="rounded-full bg-white px-2 py-1 text-xs text-muted">
                  {items.length}
                </span>
              </div>

              {items.length === 0 && (
                <div className="py-8 text-center text-xs text-muted">
                  <LayoutDashboard
                    size={24}
                    className="mx-auto mb-2 opacity-40"
                  />
                  No tasks
                </div>
              )}

              {items.map((task) => (
                <div
                  key={task.id}
                  className="mb-3 space-y-3 rounded-xl border border-border bg-white p-3"
                >

                  <div className="flex items-start gap-2">

                    <p className={`flex-1 break-words text-sm font-medium ${
                      task.status === "done"
                        ? "line-through text-muted"
                        : ""
                    }`}>
                      {task.title}
                    </p>

                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Edit ${task.title}`}
                      onClick={() => editTask(task)}
                      className="text-muted hover:text-primary disabled:opacity-40"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Delete ${task.title}`}
                      onClick={() => void removeTask(task)}
                      className="text-muted hover:text-red-600 disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                    </button>

                  </div>

                  {task.description && (
                    <p className="whitespace-pre-wrap break-words text-xs text-muted">
                      {task.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">

                    <span className={`rounded-full px-2 py-1 text-xs capitalize ${priorityStyles[task.priority]}`}>
                      {task.priority}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-muted">
                      {task.source === "server" ? (
                        <>
                          <Database size={12} />
                          Database
                        </>
                      ) : (
                        <>
                          <HardDrive size={12} />
                          Local
                        </>
                      )}
                    </span>

                  </div>

                  {task.dueDate && (
                    <div className="flex items-center gap-1 text-xs text-muted">
                      <CalendarDays size={14} />
                      {task.dueDate.slice(0, 10)}
                    </div>
                  )}

                  <select
                    value={task.status}
                    disabled={busy}
                    aria-label={`Status of ${task.title}`}
                    onChange={(event) =>
                      void changeStatus(
                        task,
                        event.target.value as Task["status"]
                      )
                    }
                    className="w-full rounded-lg border border-border bg-white p-2 text-xs"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Completed</option>
                  </select>

                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}