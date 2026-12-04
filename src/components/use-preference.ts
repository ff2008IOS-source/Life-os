"use client";
import { useCallback, useState } from "react";
import { useWorkspace } from "./workspace-provider";
import type { PreferenceKey } from "@/lib/preferences";

/**
 * A display preference saved to the account: read from the profile that
 * loads with the page, changed immediately, then saved.
 */
export function usePreference<T>(key: PreferenceKey, fallback: T) {
  const { data, request, notify } = useWorkspace();
  const saved = data.profile.ui_preferences?.[key] as T | undefined;
  const [local, setLocal] = useState<{ value: T } | null>(null);
  const value = local ? local.value : (saved ?? fallback);
  const set = useCallback(
    (next: T) => {
      setLocal({ value: next });
      const save = () =>
        request("/api/v1/preferences", {
          method: "PATCH",
          body: JSON.stringify({ key, value: next }),
        });
      // One quiet retry, then say so: a choice that isn't saved to the
      // account would silently come back different on the next visit.
      void save()
        .catch(
          () =>
            new Promise((r) => setTimeout(r, 1500)).then(
              save,
            ) as Promise<unknown>,
        )
        .catch(() =>
          notify("Couldn’t save that change to your account.", undefined, {
            label: "Try again",
            action: async () => {
              await save();
            },
          }),
        );
    },
    [key, request, notify],
  );
  return [value, set] as const;
}
