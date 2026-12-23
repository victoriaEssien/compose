import { useCallback, useEffect, useRef, useState } from "react";

import type { PostData } from "@/slides/contract";
import { saveDocumentAction } from "./actions";

export type SaveStatus = "saved" | "saving" | "error";

const DEBOUNCE_MS = 700;

/**
 * Saves the post a moment after each change, one save at a time, always the newest version.
 * `flush` saves now and says whether everything is saved, for leaving the editor.
 */
export function useAutosave(postId: string, document: PostData) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [error, setError] = useState<string | null>(null);
  const saved = useRef(document);
  const latest = useRef(document);
  const running = useRef<Promise<boolean> | null>(null);
  latest.current = document;

  const save = useCallback(async (): Promise<boolean> => {
    while (running.current) await running.current;
    const target = latest.current;
    if (target === saved.current) return true;
    setStatus("saving");
    const run = saveDocumentAction(postId, target).then(
      (result) => {
        if (!result.ok) {
          setStatus("error");
          setError(result.error);
          return false;
        }
        saved.current = target;
        setError(null);
        if (latest.current === target) setStatus("saved");
        return true;
      },
      () => {
        setStatus("error");
        setError("Could not reach Compose. Check your connection.");
        return false;
      },
    );
    running.current = run;
    const ok = await run;
    running.current = null;
    return ok;
  }, [postId]);

  useEffect(() => {
    if (document === saved.current) return;
    setStatus("saving");
    const timer = setTimeout(() => void save(), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [document, save]);

  // Closing the tab with changes not yet saved asks first.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (latest.current !== saved.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  /** Takes `next` as already saved: it came from the server, so there is nothing to send. */
  const rebase = useCallback((next: PostData) => {
    saved.current = next;
    latest.current = next;
    setStatus("saved");
    setError(null);
  }, []);

  const flush = useCallback(async () => {
    const ok = await save();
    return ok && latest.current === saved.current;
  }, [save]);

  return { status, error, retry: save, flush, rebase };
}
