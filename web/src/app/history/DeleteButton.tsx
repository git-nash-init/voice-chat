"use client";

import { useTransition } from "react";
import { deleteConversationAction } from "./actions";

export function DeleteButton({ conversationId }: { conversationId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (!confirm("Delete this conversation? This can't be undone.")) return;
        startTransition(() => {
          deleteConversationAction(conversationId);
        });
      }}
      className="text-xs text-red-700 underline disabled:opacity-50"
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}
