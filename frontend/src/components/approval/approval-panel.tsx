"use client";

import {
  ShieldCheck,
  Clock
} from "lucide-react";

import { useAppStore } from "@/store/app-store";

import ApprovalCard from "@/components/approval/approval-card";

export default function ApprovalPanel() {

  const approvals = useAppStore(
    (state) => state.approvals
  );

  const approveRequest = useAppStore(
    (state) => state.approveRequest
  );

  const cancelRequest = useAppStore(
    (state) => state.cancelRequest
  );

  const editRequest = useAppStore(
    (state) => state.editRequest
  );

  const mode = useAppStore((state) => state.mode);

  const currentApprovals = approvals.filter((action) => {
    const actionMode = action.payload.mode;

    if (actionMode === "campus" || actionMode === "developer") {
      return actionMode === mode;
    }

    return action.actionType === "apply-patch"
      ? mode === "developer"
      : mode === "campus";
  });

  const pendingCount = currentApprovals.filter(
    (action) => action.status === "pending"
  ).length;

  if (currentApprovals.length === 0) return null;

  const sortedApprovals = [...currentApprovals].reverse();

  return (
    <section className="space-y-4">

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-primary-light p-3 text-primary">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-semibold">
              Action Centre
            </h2>

            <p className="text-xs text-muted">
              Review and manage agent actions.
            </p>
          </div>

        </div>

        <span className="flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-800">
          <Clock size={14} />
          {pendingCount} pending
        </span>

      </div>

      {sortedApprovals.map((action) => (

        <ApprovalCard
          key={action.id}
          action={action}
          onApprove={() => approveRequest(action.id)}
          onCancel={() => cancelRequest(action.id)}
          onEdit={(payload) =>
            editRequest(action.id, payload)
          }
        />

      ))}

    </section>
  );
}

