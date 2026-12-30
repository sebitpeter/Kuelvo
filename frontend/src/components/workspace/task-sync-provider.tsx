"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";
import { taskSync } from "@/services/api/task-sync";

export default function TaskSyncProvider() {
  useEffect(() => {
    let active = true;

    async function synchronize() {
      if (!active) return;
      if (!useAppStore.persist.hasHydrated()) return;

      try {
        await taskSync.refresh();
      } catch (error) {
        if (active) {
          console.warn(
            "Kuelvo task synchronization failed:",
            error
          );
        }
      }
    }

    const unsubscribe =
      useAppStore.persist.onFinishHydration(() => {
        void synchronize();
      });

    if (useAppStore.persist.hasHydrated()) {
      void synchronize();
    }

    window.addEventListener("online", synchronize);

    return () => {
      active = false;
      unsubscribe();

      window.removeEventListener(
        "online",
        synchronize
      );
    };
  }, []);

  return null;
}