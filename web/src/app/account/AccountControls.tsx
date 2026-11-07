"use client";

import { useActionState, useTransition } from "react";
import {
  deleteAccountAction,
  deleteMemoryAction,
  exportDataAction,
  updateDisplayNameAction,
} from "./actions";

export function DisplayNameForm({ currentName }: { currentName: string | null }) {
  const [state, formAction, pending] = useActionState(updateDisplayNameAction, {
    error: null,
  });

  return (
    <form action={formAction} className="flex items-end gap-3">
      <div className="flex-1">
        <label className="mb-1 block text-sm font-medium text-ink/70">Display name</label>
        <input
          type="text"
          name="displayName"
          defaultValue={currentName ?? ""}
          required
          className="w-full rounded-lg border border-ember-900/15 bg-paper px-4 py-2.5 text-ink focus:border-accent focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-ember-900 px-5 py-2.5 text-sm font-medium text-paper disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save"}
      </button>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
    </form>
  );
}

export function ExportButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const result = await exportDataAction();
          if (result.error || !result.data) {
            alert(result.error || "Export failed.");
            return;
          }
          const blob = new Blob([JSON.stringify(result.data, null, 2)], {
            type: "application/json",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `my-data-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
        });
      }}
      className="rounded-full border border-ember-900/15 px-5 py-2.5 text-sm font-medium text-ink/70 transition hover:bg-paper-deep disabled:opacity-50"
    >
      {isPending ? "Preparing..." : "Export my data"}
    </button>
  );
}

export function DeleteAccountButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (
          !confirm(
            "Delete your account? Your login is blocked immediately; your data is permanently purged within 30 days, including backups. This can't be undone."
          )
        )
          return;
        startTransition(() => {
          deleteAccountAction();
        });
      }}
      className="rounded-full bg-red-700 px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-red-600 disabled:opacity-50"
    >
      {isPending ? "Deleting..." : "Delete my account"}
    </button>
  );
}

export function DeleteMemoryButton({ memoryId }: { memoryId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(() => {
          deleteMemoryAction(memoryId);
        })
      }
      className="text-xs text-red-700 underline disabled:opacity-50"
    >
      {isPending ? "..." : "Delete"}
    </button>
  );
}
