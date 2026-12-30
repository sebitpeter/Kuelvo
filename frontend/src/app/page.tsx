"use client";

import { FileText, Trash2 } from "lucide-react";

import Header from "@/components/layout/header";
import ConnectionStatus from "@/components/status/connection-status";
import Navigation from "@/components/layout/navigation";
import MemoryDrawer from "@/components/memory/memory-drawer";
import MemorySyncProvider from "@/components/memory/memory-sync-provider";
import TaskSyncProvider from "@/components/workspace/task-sync-provider";
import MemoryManager from "@/components/memory/memory-manager";
import ChatPanel from "@/components/chat/chat-panel";
import SmartNudges from "@/components/nudges/smart-nudges";
import WorkspaceBoard from "@/components/workspace/workspace-board";
import { useAppStore } from "@/store/app-store";

export default function Home() {
  const activeTab = useAppStore((state) => state.activeTab);
  const mode = useAppStore((state) => state.mode);
  const files = useAppStore((state) => state.files);
  const deleteFile = useAppStore((state) => state.deleteFile);

  return (
    <div className="flex min-h-dvh flex-col">
      <MemorySyncProvider />
      <TaskSyncProvider />
      <Header />

      <div className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl justify-end px-4 py-2">
          <ConnectionStatus />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <Navigation />

        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:p-8">

          {activeTab === "chat" && (
  <>
    <SmartNudges />
    <ChatPanel />
  </>
)}

          {activeTab === "workspace" && <WorkspaceBoard />}

          {activeTab === "memory" && (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">
                  Memory & Files
                </h1>

                <p className="mt-2 text-sm text-muted">
                  Manage your saved context and documents.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-white p-5">
                <MemoryManager key={mode} />
              </div>

              <div className="rounded-xl border border-border bg-white p-5">
                <h2 className="mb-4 flex items-center gap-2 font-semibold">
                  <FileText size={20} className="text-primary" />
                  Attached Files
                </h2>

                {files.length === 0 ? (
                  <p className="text-sm text-muted">
                    No files attached yet.
                  </p>
                ) : (
                  files.map((file) => (
                    <div
                      key={file.id}
                      className="mb-3 flex items-center gap-3 rounded-lg border border-border p-3"
                    >
                      <FileText
                        size={22}
                        className="shrink-0 text-primary"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-medium">
                          {file.name}
                        </p>

                        <p className="text-xs text-muted">
                          {(file.size / 1024).toFixed(1)} KB
                          - Metadata only
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => {
                          if (window.confirm("Remove this file record?")) {
                            deleteFile(file.id);
                          }
                        }}
                        className="rounded-lg p-2 text-muted hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

        </main>
      </div>

      <MemoryDrawer />
    </div>
  );
}

