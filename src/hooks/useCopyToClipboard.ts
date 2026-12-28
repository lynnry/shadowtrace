"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copies text to the clipboard and exposes which key was most recently copied.
 * The copied key resets automatically after `resetMs`, with the timer cleared
 * on unmount or when a new value is copied.
 */
export function useCopyToClipboard(resetMs = 1800) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (value: string, key = "default"): Promise<boolean> => {
      if (!value) return false;

      try {
        await navigator.clipboard.writeText(value);
        setCopiedKey(key);

        if (timeoutRef.current !== null) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current));
          timeoutRef.current = null;
        }, resetMs);

        return true;
      } catch {
        setCopiedKey(null);
        return false;
      }
    },
    [resetMs]
  );

  return { copiedKey, copy };
}
