"use client";

import { generateId } from "@/lib/generate-id";

import { useState } from "react";
import { Plus, Trash2, LayoutDashboard } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import type { Task } from "@/types";

const columns = [
  { id: "todo", label: "To Do" },
  { id: "in-progress", label: "In Progress" },
  { id: "done", label: "Completed" }
] as const;

export default function WorkspaceBoard() {
  const [title, setTitle] = useState("");

  const mode = useAppStore((state) => state.mode);
  const tasks = useAppStore((state) => state.tasks);
  const addTask = useAppStore((state) => state.addTask);
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);

  const currentTasks = tasks.filter(
    (task) => task.mode === mode
  );

  const completed = currentTasks.filter(
    (task) => task.status === "done"
  ).length;

  function createTask() {
    if (!title.trim()) return;

    addTask({
      id: generateId(),
      title: title.trim(),
      status: "todo",
      priority: "medium",
      mode
    });

    setTitle("");
  }

  return (
    <section className="space-y-6">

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

      <div className="rounded-xl border border-border bg-white p-4">
        <div className="mb-2 flex justify-between text-sm">
          <span>Overall progress</span>

          <span className="text-primary">
            {completed}/{currentTasks.length} completed
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${
                currentTasks.length
                  ? completed / currentTasks.length * 100
                  : 0
              }%`
            }}
          />
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          createTask();
        }}
        className="flex gap-2"
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a new task..."
          aria-label="New task title"
          className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm"
        />

        <button
          type="submit"
          disabled={!title.trim()}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-white disabled:opacity-40"
        >
          <Plus size={18} />
          Add
        </button>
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
                  className="mb-3 rounded-xl border border-border bg-white p-3"
                >
                  <div className="flex items-start gap-2">
                    <p className={`flex-1 text-sm font-medium ${
                      task.status === "done"
                        ? "line-through text-muted"
                        : ""
                    }`}>
                      {task.title}
                    </p>

                    <button
                      type="button"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => deleteTask(task.id)}
                      className="text-muted hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <select
                    value={task.status}
                    aria-label={`Status of ${task.title}`}
                    onChange={(event) =>
                      updateTask(task.id, {
                        status: event.target.value as Task["status"]
                      })
                    }
                    className="mt-3 w-full rounded-lg border border-border bg-white p-2 text-xs"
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

