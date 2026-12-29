"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/app-store";

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function hydrate() {
      try {
        await useAppStore.persist.rehydrate();
      } catch (error) {
        console.error("Storage hydration failed:", error);
      } finally {
        setReady(true);
      }
    }

    void hydrate();
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
          <p className="text-sm text-muted">
            Loading Kuelvo...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
