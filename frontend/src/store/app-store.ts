import {
  approveAction,
  cancelAction,
  editAction
} from "@/services/approval-service";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  AppMode,
  AppTab,
  Message,
  MemoryItem,
  Task,
  WorkspaceFile,
  ApprovalAction,
} from "@/types";

interface AppState {
  mode: AppMode;
  activeTab: AppTab;
  memoryOpen: boolean;

  messages: Message[];
  memories: MemoryItem[];
  tasks: Task[];
  files: WorkspaceFile[];
  approvals: ApprovalAction[];
  savedMessageIds: string[];

  setMode: (mode: AppMode) => void;
  setActiveTab: (tab: AppTab) => void;
  toggleMemory: () => void;

  addMessage: (message: Message) => void;
  clearMessages: (mode: AppMode) => void;

  addMemory: (memory: MemoryItem) => void;
  mergeServerMemories: (memories: MemoryItem[]) => void;
  updateMemory: (id: string, updates: Partial<MemoryItem>) => void;
  deleteMemory: (id: string) => void;

  addTask: (task: Task) => void;
  mergeServerTasks: (tasks: Task[]) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  addFile: (file: WorkspaceFile) => void;
  deleteFile: (id: string) => void;

  addApproval: (approval: ApprovalAction) => void;
  approveRequest: (id: string) => void;
  cancelRequest: (id: string) => void;
  editRequest: (
    id: string,
    payload: Record<string, unknown>
  ) => void;

  saveChecklist: (messageId: string, tasks: Task[]) => void;
  markChecklistSaved: (messageId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      mode: "campus",
      activeTab: "chat",
      memoryOpen: false,

      messages: [],
      memories: [],
      tasks: [],
      files: [],
      approvals: [],
      savedMessageIds: [],

      setMode: (mode) => set({ mode }),

      setActiveTab: (activeTab) => set({ activeTab }),

      toggleMemory: () =>
        set((state) => ({
          memoryOpen: !state.memoryOpen,
        })),

      addMessage: (message) =>
        set((state) => ({
          messages: [...state.messages, message],
        })),

      clearMessages: (mode) =>
        set((state) => ({
          messages: state.messages.filter(
            (message) => message.mode !== mode
          ),
        })),

      mergeServerMemories: (memories) =>
        set((state) => ({
          memories: [
            ...state.memories.filter(
              (memory) =>
                memory.source !== "server" &&
                !memories.some(
                  (serverMemory) =>
                    serverMemory.id === memory.id
                )
            ),
            ...memories.map((memory) => ({
              ...memory,
              source: "server" as const
            }))
          ]
        })),

      addMemory: (memory) =>
        set((state) => ({
          memories: [...state.memories, memory],
        })),

      updateMemory: (id, updates) =>
        set((state) => ({
          memories: state.memories.map((memory) =>
            memory.id === id
              ? { ...memory, ...updates }
              : memory
          ),
        })),

      deleteMemory: (id) =>
        set((state) => ({
          memories: state.memories.filter(
            (memory) => memory.id !== id
          ),
        })),

      mergeServerTasks: (tasks) =>
        set((state) => ({
          tasks: [
            ...state.tasks.filter(
              (task) =>
                task.source !== "server" &&
                !tasks.some(
                  (serverTask) =>
                    serverTask.id === task.id
                )
            ),
            ...tasks.map((task) => ({
              ...task,
              source: "server" as const
            }))
          ]
        })),

      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, task],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updates }
              : task
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter(
            (task) => task.id !== id
          ),
        })),

      addFile: (file) =>
        set((state) => ({
          files: [...state.files, file],
        })),

      deleteFile: (id) =>
        set((state) => ({
          files: state.files.filter(
            (file) => file.id !== id
          ),
        })),

      addApproval: (approval) =>
        set((state) => ({
          approvals: [...state.approvals, approval],
        })),

      approveRequest: (id) =>
        set((state) => ({
          approvals: state.approvals.map((action) =>
            action.id === id && action.status === "pending"
              ? approveAction(action)
              : action
          ),
        })),

      cancelRequest: (id) =>
        set((state) => ({
          approvals: state.approvals.map((action) =>
            action.id === id &&
            (action.status === "pending" ||
             action.status === "approved")
              ? cancelAction(action)
              : action
          ),
        })),

      editRequest: (id, payload) =>
        set((state) => ({
          approvals: state.approvals.map((action) =>
            action.id === id &&
            (action.status === "pending" ||
             action.status === "approved")
              ? editAction(action, payload)
              : action
          ),
        })),

      markChecklistSaved: (messageId) =>
        set((state) => {
          if (state.savedMessageIds.includes(messageId)) {
            return state;
          }

          return {
            savedMessageIds: [
              ...state.savedMessageIds,
              messageId
            ]
          };
        }),

      saveChecklist: (messageId, tasks) =>
        set((state) => {
          if (state.savedMessageIds.includes(messageId)) {
            return state;
          }

          return {
            tasks: [...state.tasks, ...tasks],
            savedMessageIds: [
              ...state.savedMessageIds,
              messageId,
            ],
          };
        }),
    }),

    {
      name: "kuelvo-storage",
      version: 1,

      storage: createJSONStorage(() => localStorage),

      skipHydration: true,

      partialize: (state) => ({
        mode: state.mode,
        messages: state.messages,
        memories: state.memories,
        tasks: state.tasks,
        files: state.files,
        approvals: state.approvals,
        savedMessageIds: state.savedMessageIds,
      }),
    }
  )
);

