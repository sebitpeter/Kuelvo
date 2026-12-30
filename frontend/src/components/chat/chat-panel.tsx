"use client";

import { generateId } from "@/lib/generate-id";

import { useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Paperclip,
  Mic,
  ShieldCheck,
  LoaderCircle,
  ListPlus,
  GraduationCap,
  Code2
} from "lucide-react";

import { useAppStore } from "@/store/app-store";
import { checklistSync } from "@/services/api/checklist-sync";
import { generateResponse } from "@/services/ai-service";
import { proposeAction } from "@/services/action-proposal";
import { createSessionMemory } from "@/services/session-service";
import { retrieveRelevantMemories } from "@/services/memory-service";
import { APP_CONFIG } from "@/config/app";
import ApprovalPanel from "@/components/approval/approval-panel";

export default function ChatPanel() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingChecklistId, setSavingChecklistId] =
    useState<string | null>(null);

  const [checklistError, setChecklistError] = useState("");
  const [checklistNotice, setChecklistNotice] = useState("");

  const checklistLock = useRef(false);
  const savedMessages = useAppStore((state) => state.savedMessageIds);

  const fileInput = useRef<HTMLInputElement>(null);

  const mode = useAppStore((state) => state.mode);
  const messages = useAppStore((state) => state.messages);
  const memories = useAppStore((state) => state.memories);
  const addMessage = useAppStore((state) => state.addMessage);
  const markChecklistSaved = useAppStore((state) => state.markChecklistSaved);
  const addFile = useAppStore((state) => state.addFile);

  const currentMessages = messages.filter(
    (message) => message.mode === mode
  );

  const suggestions = mode === "campus"
    ? [
        "Summarise my lecture notes",
        "Plan a community event",
        "Create a revision timetable",
        "Draft an event announcement"
      ]
    : [
        "Debug a terminal error",
        "Review a code snippet",
        "Resume my last project",
        "Create a development checklist"
      ];

  async function sendMessage(text: string) {
    const content = text.trim();

    if (!content || loading) return;

    addMessage({
      id: generateId(),
      role: "user",
      content,
      mode,
      createdAt: new Date().toISOString()
    });

    setInput("");
    setLoading(true);

    try {
      const proposal = proposeAction(content, mode);

      if (proposal) {
        useAppStore.getState().addApproval({
          ...proposal,
          payload: {
            ...proposal.payload,
            mode
          }
        });

        addMessage({
          id: generateId(),
          role: "assistant",
          content: [
            "ACTION APPROVAL REQUIRED",
            "",
            proposal.description,
            "",
            "Review the request in the Action Centre.",
            "Complete any missing information and approve only when you are satisfied.",
            "",
            "No external action has been performed."
          ].join("\n"),
          mode,
          createdAt: new Date().toISOString()
        });

        return;
      }

      const relevantMemories = retrieveRelevantMemories(
        content,
        mode,
        memories
      );

      const response = await generateResponse(
        content,
        mode,
        relevantMemories
      );

      addMessage({
        id: generateId(),
        role: "assistant",
        content: response.content,
        suggestedTasks: response.suggestedTasks,
        memoryIds: response.memoryIds,
        mode,
        createdAt: new Date().toISOString()
      });
      if (mode === "developer") {
        const session = createSessionMemory(
          content,
          response
        );

        if (session) {
          const store = useAppStore.getState();

          const existingSession = store.memories.find(
            (memory) => memory.id === session.id
          );

          if (existingSession) {
            store.updateMemory(session.id, session);
          } else {
            store.addMemory(session);
          }
        }
      }

    } catch {
      addMessage({
        id: generateId(),
        role: "assistant",
        content: "Something went wrong. Please try again.",
        mode,
        createdAt: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  }

  async function saveTasks(
    messageId: string,
    tasks: string[]
  ) {
    if (checklistLock.current || tasks.length === 0) return;

    const store = useAppStore.getState();

    if (store.savedMessageIds.includes(messageId)) return;

    const message = store.messages.find(
      (item) => item.id === messageId
    );

    if (!message || message.role !== "assistant") return;

    checklistLock.current = true;

    setSavingChecklistId(messageId);
    setChecklistError("");
    setChecklistNotice("");

    try {
      const result = await checklistSync.save({
        messageId,
        mode: message.mode,
        tasks
      });

      markChecklistSaved(messageId);

      if (!result.workspaceRefreshed) {
        setChecklistNotice(
          "Checklist saved to the database. Refresh your Workspace to retrieve the tasks."
        );
      } else if (result.alreadyImported) {
        setChecklistNotice(
          "This checklist was already saved. No duplicate tasks were created."
        );
      } else {
        setChecklistNotice(
          `${result.count} tasks saved to your workspace.`
        );
      }

    } catch (error) {
      setChecklistError(
        error instanceof Error
          ? error.message
          : "Unable to save checklist. Please try again."
      );
    } finally {
      checklistLock.current = false;
      setSavingChecklistId(null);
    }
  }

  function attachFiles(files: FileList | null) {
    if (!files) return;

    Array.from(files).forEach((file) => {
      addFile({
        id: generateId(),
        name: file.name,
        type: file.type,
        size: file.size,
        uploadedAt: new Date().toISOString()
      });

      addMessage({
        id: generateId(),
        role: "assistant",
        content: `File selected: ${file.name}\nFile metadata saved. Document processing is not connected yet.`,
        mode,
        createdAt: new Date().toISOString()
      });
    });

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6">

      <div className="flex items-center justify-between">
        <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary">
          {APP_CONFIG.modes[mode].label}
        </span>

        <span className="text-xs text-muted">
          Mock AI engine
        </span>
      </div>

            {mode === "developer" && (
        <button
          type="button"
          disabled={loading}
          onClick={() =>
            sendMessage("Resume my last project")
          }
          className="flex items-center justify-center gap-2 rounded-xl border border-primary bg-primary-light p-3 text-sm font-medium text-primary disabled:opacity-50"
        >
          <Code2 size={18} />
          Resume Previous Session
        </button>
      )}
            {mode === "developer" &&
        memories.some(
          (memory) =>
            memory.id === "developer-last-session"
        ) && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-xs text-primary">
            <ShieldCheck size={16} />
            Latest developer session saved locally.
          </div>
        )}

      {currentMessages.length === 0 && (
        <>
          <div className="py-6 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <Sparkles size={32} />
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Welcome to {APP_CONFIG.name}
            </h1>

            <p className="mt-3 text-muted">
              {mode === "campus"
                ? "What are we learning or organising today?"
                : "What are we building or debugging today?"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(suggestion)}
                className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 text-left text-sm font-medium transition hover:border-primary hover:bg-primary-light disabled:opacity-50"
              >
                {mode === "campus" ? (
                  <GraduationCap
                    size={21}
                    className="shrink-0 text-primary"
                  />
                ) : (
                  <Code2
                    size={21}
                    className="shrink-0 text-primary"
                  />
                )}

                {suggestion}
              </button>
            ))}
          </div>
        </>
      )}

      <div
        className="flex flex-col gap-5"
        aria-live="polite"
      >
        {currentMessages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[90%] rounded-2xl p-4 ${
                message.role === "user"
                  ? "bg-primary text-white"
                  : "border border-border bg-white"
              }`}
            >
              {message.role === "assistant" && (
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
                  <Sparkles size={17} />
                  Kuelvo
                </div>
              )}

              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                {message.content}
              </p>

                            {message.memoryIds &&
                message.memoryIds.length > 0 && (
                  <div className="mt-4 border-t border-border pt-3">
                    <p className="mb-2 text-xs font-semibold text-muted">
                      Memory references
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {message.memoryIds.map((id) => {
                        const memory = memories.find(
                          (item) => item.id === id
                        );

                        return (
                          <span
                            key={id}
                            className="rounded-full bg-primary-light px-3 py-1 text-xs text-primary"
                          >
                            {memory?.title ?? "Deleted memory"}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              {message.suggestedTasks &&
                message.suggestedTasks.length > 0 && (
                  <button
                    type="button"
                    disabled={savedMessages.includes(message.id) || savingChecklistId !== null}
                    onClick={() =>
                      void saveTasks(
                        message.id,
                        message.suggestedTasks ?? []
                      )
                    }
                    className="mt-4 flex items-center gap-2 rounded-lg border border-primary px-3 py-2 text-xs font-medium text-primary hover:bg-primary-light disabled:opacity-50"
                  >
                    {savingChecklistId === message.id ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <ListPlus size={16} />
                    )}

                    {savingChecklistId === message.id
                      ? "Saving checklist..."
                      : savedMessages.includes(message.id)
                        ? "Saved to workspace"
                        : "Save checklist to workspace"}
                  </button>
                )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <LoaderCircle
              size={18}
              className="animate-spin text-primary"
            />
            Kuelvo is preparing a response...
          </div>
        )}
      </div>

      {checklistError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {checklistError}
        </div>
      )}

      {checklistNotice && (
        <div
          role="status"
          className="rounded-xl border border-primary bg-primary-light p-3 text-sm text-primary"
        >
          {checklistNotice}
        </div>
      )}

      <ApprovalPanel />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage(input);
        }}
        className="rounded-2xl border border-border bg-white p-4 shadow-sm"
      >
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={
            mode === "campus"
              ? "Ask Kuelvo anything..."
              : "Paste an error, code snippet or question..."
          }
          aria-label="Chat message"
          rows={3}
          className="w-full resize-y bg-transparent text-sm outline-none"
        />

        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.txt,.docx,.pptx,image/*"
          multiple
          hidden
          onChange={(event) =>
            attachFiles(event.target.files)
          }
        />

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">

            <button
              type="button"
              title="Attach files"
              aria-label="Attach files"
              onClick={() => fileInput.current?.click()}
              className="rounded-lg p-2 text-muted hover:bg-slate-100"
            >
              <Paperclip size={20} />
            </button>

            <button
              type="button"
              disabled
              title="Voice notes coming soon"
              aria-label="Voice notes coming soon"
              className="rounded-lg p-2 text-muted opacity-40"
            >
              <Mic size={20} />
            </button>

          </div>

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
          >
            <Send size={17} />
            Send
          </button>
        </div>
      </form>

      <div className="flex items-center justify-center gap-2 text-center text-xs text-muted">
        <ShieldCheck size={16} className="shrink-0 text-primary" />
        External actions require your approval.
      </div>
    </section>
  );
}










