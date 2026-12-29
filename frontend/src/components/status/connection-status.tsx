"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { healthApi } from "@/services/api/health-api";

type ConnectionState =
  | "checking"
  | "connected"
  | "limited"
  | "disconnected";

const statusConfig = {
  checking: {
    label: "Connecting",
    color: "bg-gray-400"
  },
  connected: {
    label: "Connected",
    color: "bg-green-500"
  },
  limited: {
    label: "Limited connection",
    color: "bg-amber-500"
  },
  disconnected: {
    label: "Disconnected",
    color: "bg-red-500"
  }
};

export default function ConnectionStatus() {
  const [status, setStatus] =
    useState<ConnectionState>("checking");

  const [checking, setChecking] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    let running = false;

    async function checkConnection() {
      if (running) return;

      running = true;

      if (active) setChecking(true);

      try {
        const backend =
          await healthApi.getBackendHealth();

        if (backend.status !== "online") {
          throw new Error("Backend unavailable");
        }

        try {
          const database =
            await healthApi.getDatabaseHealth();

          if (active) {
            setStatus(
              database.status === "connected"
                ? "connected"
                : "limited"
            );
          }
        } catch {
          if (active) setStatus("limited");
        }
      } catch {
        if (active) setStatus("disconnected");
      } finally {
        running = false;

        if (active) setChecking(false);
      }
    }

    void checkConnection();

    const interval = window.setInterval(
      checkConnection,
      60000
    );

    window.addEventListener("online", checkConnection);
    window.addEventListener("offline", checkConnection);

    return () => {
      active = false;
      window.clearInterval(interval);

      window.removeEventListener(
        "online",
        checkConnection
      );

      window.removeEventListener(
        "offline",
        checkConnection
      );
    };
  }, [refreshKey]);

  const config = statusConfig[status];

  return (
    <div
      className="flex items-center gap-2 text-xs text-gray-500"
      aria-live="polite"
    >
      {checking ? (
        <LoaderCircle
          className="h-3 w-3 animate-spin"
        />
      ) : (
        <span
          className={`h-2 w-2 rounded-full ${config.color}`}
        />
      )}

      <span>{config.label}</span>

      <button
        type="button"
        title="Check server connection"
        aria-label="Check server connection"
        disabled={checking}
        onClick={() => setRefreshKey(value => value + 1)}
        className="rounded p-1 hover:bg-gray-100 disabled:opacity-50"
      >
        <RefreshCw className="h-3 w-3" />
      </button>
    </div>
  );
}