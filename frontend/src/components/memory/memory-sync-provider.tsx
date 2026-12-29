"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";
import { memorySync } from "@/services/api/memory-sync";

export default function MemorySyncProvider() {
  useEffect(() => {
    let active = true;

    async function synchronize() {
      if (!active) return;

      try {
        await memorySync.refresh();
      } catch (error) {
        console.warn(
          "Memory synchronization unavailable:",
          error
        );
      }
    }

    const unsubscribe =
      useAppStore.persist.onFinishHydration(() => {
        void synchronize();
      });

    if (useAppStore.persist.hasHydrated()) {
      void synchronize();
    }

    window.addEventListener(
      "online",
      synchronize
    );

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