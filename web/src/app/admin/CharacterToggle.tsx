"use client";

import { useTransition } from "react";
import { toggleCharacterActiveAction } from "./actions";

export function CharacterToggle({
  characterId,
  isActive,
}: {
  characterId: string;
  isActive: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(() => {
          toggleCharacterActiveAction(characterId, !isActive);
        })
      }
      className={`rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
        isActive ? "bg-green-900/10 text-green-800" : "bg-ember-900/5 text-ink/40"
      }`}
    >
      {isPending ? "..." : isActive ? "Active" : "Inactive"}
    </button>
  );
}
