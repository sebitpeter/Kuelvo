"use client";

import { useState } from "react";
import {
  Brain,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  FolderCode,
  History,
  X,
  Save,
} from "lucide-react";

import { useAppStore } from "@/store/app-store";
import { memorySync } from "@/services/api/memory-sync";
import type { MemoryItem } from "@/types";

const memoryTypes = [
  { value: "fact", label: "Saved Fact", icon: Brain },
  { value: "deadline", label: "Deadline", icon: CalendarDays },
  { value: "project", label: "Project Context", icon: FolderCode },
  { value: "session", label: "Session State", icon: History },
] as const;

export default function MemoryManager() {
  const mode = useAppStore((state) => state.mode);
  const memories = useAppStore((state) => state.memories);

  const updateMemory = useAppStore((state) => state.updateMemory);
  const deleteMemory = useAppStore((state) => state.deleteMemory);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<MemoryItem["type"]>("fact");
  const [dueDate, setDueDate] = useState("");

  const currentMemories = memories.filter(
    (memory) => memory.mode === mode
  );

  function resetForm() {
    setTitle("");
    setContent("");
    setType("fact");
    setDueDate("");
    setEditingId(null);
    setShowForm(false);
  }

  async function saveMemory() {
    if (saving) return;
    if (!title.trim() || !content.trim()) return;
    if (type === "deadline" && !dueDate) return;

    setSaving(true);
    setError("");

    try {
      const values = {
        title: title.trim(),
        content: content.trim(),
        type,
        dueDate:
          type === "deadline" && dueDate
            ? new Date(dueDate).toISOString()
            : null
      };

      if (editingId) {
        const existing = useAppStore
          .getState()
          .memories.find(
            (memory) => memory.id === editingId
          );

        if (!existing) {
          throw new Error("Memory not found.");
        }

        if (existing.source === "server") {
          await memorySync.update(
            editingId,
            values
          );
        } else {
          updateMemory(editingId, {
            ...values,
            dueDate:
              type === "deadline"
                ? dueDate
                : undefined
          });
        }
      } else {
        await memorySync.create({
          ...values,
          mode
        });
      }

      resetForm();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save memory."
      );
    } finally {
      setSaving(false);
    }
  }

  function editMemory(memory: MemoryItem) {
    setEditingId(memory.id);
    setTitle(memory.title);
    setContent(memory.content);
    setType(memory.type);
    setDueDate(memory.dueDate?.slice(0, 10) ?? "");
    setShowForm(true);
  }

  async function removeMemory(id: string) {
    if (saving) return;

    if (!window.confirm(
      "Delete this memory permanently?"
    )) return;

    setSaving(true);
    setError("");

    try {
      const memory = useAppStore
        .getState()
        .memories.find(
          (item) => item.id === id
        );

      if (!memory) {
        throw new Error("Memory not found.");
      }

      if (memory.source === "server") {
        await memorySync.remove(id);
      } else {
        deleteMemory(id);
      }

      if (editingId === id) {
        resetForm();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete memory."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4">

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <Brain size={20} className="text-primary" />
            Saved Memory
          </h2>

          <p className="mt-1 text-xs text-muted">
            {currentMemories.length} saved items
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white"
        >
          <Plus size={16} />
          Add Memory
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void saveMemory();
          }}
          className="space-y-3 rounded-xl border border-border bg-white p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {editingId ? "Edit Memory" : "New Memory"}
            </h3>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              aria-label="Close memory form"
              className="rounded-lg p-1 text-muted"
            >
              <X size={18} />
            </button>
          </div>

          <label className="block text-xs font-medium">
            Memory type
            <select
              value={type}
              onChange={(event) =>
                setType(event.target.value as MemoryItem["type"])
              }
              className="mt-1 w-full rounded-lg border border-border bg-white p-3 text-sm"
            >
              {memoryTypes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium">
            Title
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Memory title"
              className="mt-1 w-full rounded-lg border border-border p-3 text-sm"
            />
          </label>

          <label className="block text-xs font-medium">
            Information
            <textarea
              required
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="What should Kuelvo remember?"
              rows={4}
              className="mt-1 w-full rounded-lg border border-border p-3 text-sm"
            />
          </label>

          {type === "deadline" && (
            <label className="block text-xs font-medium">
              Due date
              <input
                type="date"
                required
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border p-3 text-sm"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary p-3 text-sm font-medium text-white"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Memory"}
          </button>
        </form>
      )}

      {currentMemories.length === 0 && !showForm && (
        <div className="rounded-xl border border-dashed border-border py-10 text-center">
          <Brain
            size={36}
            className="mx-auto mb-3 text-slate-300"
          />

          <p className="text-sm font-medium">
            No memories yet
          </p>

          <p className="mt-2 px-4 text-xs text-muted">
            Save important facts, deadlines and project context.
          </p>
        </div>
      )}

      {currentMemories.map((memory) => {
        const definition = memoryTypes.find(
          (item) => item.value === memory.type
        );

        const Icon = definition?.icon ?? Brain;

        return (
          <article
            key={memory.id}
            className="rounded-xl border border-border bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary-light p-2 text-primary">
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">
                  {definition?.label}
                  {" - "}
                  {memory.source === "server"
                    ? "Database"
                    : "Local"}
                </p>

                <h3 className="break-words text-sm font-semibold">
                  {memory.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label={`Edit ${memory.title}`}
                disabled={saving}
                onClick={() => editMemory(memory)}
                className="rounded-lg p-2 text-muted hover:bg-slate-100"
              >
                <Pencil size={16} />
              </button>

              <button
                type="button"
                aria-label={`Delete ${memory.title}`}
                disabled={saving}
                onClick={() => void removeMemory(memory.id)}
                className="rounded-lg p-2 text-muted hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {memory.content}
            </p>

            {memory.dueDate && (
              <div className="mt-3 flex items-center gap-2 text-xs font-medium text-primary">
                <CalendarDays size={15} />
                Due: {memory.dueDate}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
