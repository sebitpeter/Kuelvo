"use client";

import { useState } from "react";
import {
  ShieldAlert,
  Check,
  X,
  Pencil,
  Clock
} from "lucide-react";

import type { ApprovalAction } from "@/types";
import { validateApprovalPayload } from "@/services/approval-validation";

interface ApprovalCardProps {
  action: ApprovalAction;
  onApprove: () => void;
  onCancel: () => void;
  onEdit: (payload: Record<string, unknown>) => void;
}

export default function ApprovalCard({
  action,
  onApprove,
  onCancel,
  onEdit
}: ApprovalCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const pending = action.status === "pending";
  const validation = validateApprovalPayload(action);
  const editable = pending || action.status === "approved";

  function startEditing() {
    setDraft(JSON.stringify(action.payload, null, 2));
    setError("");
    setEditing(true);
  }

  function saveChanges() {
    try {
      const payload = JSON.parse(draft);

      if (
        typeof payload !== "object" ||
        payload === null ||
        Array.isArray(payload)
      ) {
        throw new Error("Payload must be a JSON object.");
      }

      onEdit(payload);
      setEditing(false);
      setError("");
    } catch {
      setError("Enter a valid JSON object.");
    }
  }

  return (
    <article className="rounded-2xl border border-amber-300 bg-white p-4 md:p-5">

      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
          <ShieldAlert size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">
            Action Approval
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Review the exact action before authorising it.
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize">
          {action.status}
        </span>
      </div>

      <div className="mt-5">
        <h4 className="font-semibold">
          {action.title}
        </h4>

        <p className="mt-2 text-sm text-slate-600">
          {action.description}
        </p>

        <p className="mt-4 text-xs font-semibold text-slate-500">
          ACTION TYPE
        </p>

        <p className="mt-1 text-sm">
          {action.actionType}
        </p>

        <p className="mt-4 text-xs font-semibold text-slate-500">
          EXACT PAYLOAD
        </p>

        {editing ? (
          <textarea
            value={draft}
            onChange={(event) =>
              setDraft(event.target.value)
            }
            className="mt-2 min-h-40 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
          />
        ) : (
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-slate-100 p-4 text-xs">
            {JSON.stringify(action.payload, null, 2)}
          </pre>
        )}

        {error && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>

      {pending && !validation.valid && !editing && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3"
        >
          <p className="text-sm font-semibold text-amber-800">
            Additional information required
          </p>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-700">
            {validation.errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>

          <p className="mt-2 text-xs text-amber-700">
            Select Edit to complete the payload.
          </p>
        </div>
      )}

      {editing ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={saveChanges}
            className="rounded-xl bg-primary px-4 py-2 text-sm text-white"
          >
            Save changes
          </button>

          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-xl border border-border px-4 py-2 text-sm"
          >
            Discard edits
          </button>
        </div>
      ) : editable ? (
        <div className="mt-5 flex flex-wrap gap-2">

          {pending && (
            <button
              type="button"
              onClick={onApprove}
              disabled={!validation.valid}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check size={16} />
              Approve
            </button>
          )}

          <button
            type="button"
            onClick={startEditing}
            className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm"
          >
            <Pencil size={16} />
            Edit
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm text-red-600"
          >
            <X size={16} />
            Cancel
          </button>

        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-slate-500">
        <Clock size={14} />
        {action.status === "approved"
          ? "Approved. External execution is not yet connected."
          : "Approval preview - no external action performed here."}
      </div>

    </article>
  );
}

