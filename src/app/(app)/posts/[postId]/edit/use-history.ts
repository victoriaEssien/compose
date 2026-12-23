import { useCallback, useRef, useState } from "react";

type State<T> = { past: T[]; present: T; future: T[] };

const LIMIT = 100;
// Keystrokes in one field within this long of each other undo as one step.
const GROUP_MS = 1200;

/**
 * Undo and redo for the post (spec 7). Every change is a new value; `key` groups a run of changes
 * to the same thing, such as typing in one field, into a single step.
 */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState<State<T>>({ past: [], present: initial, future: [] });
  const group = useRef<{ key: string; at: number } | null>(null);

  const apply = useCallback((change: (current: T) => T, key?: string) => {
    const now = Date.now();
    const merge = Boolean(key && group.current?.key === key && now - group.current.at < GROUP_MS);
    group.current = key ? { key, at: now } : null;
    setState((s) => {
      const next = change(s.present);
      if (next === s.present) return s;
      return merge
        ? { ...s, present: next, future: [] }
        : { past: [...s.past.slice(-LIMIT + 1), s.present], present: next, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    group.current = null;
    setState((s) =>
      s.past.length
        ? {
            past: s.past.slice(0, -1),
            present: s.past[s.past.length - 1],
            future: [s.present, ...s.future],
          }
        : s,
    );
  }, []);

  const redo = useCallback(() => {
    group.current = null;
    setState((s) =>
      s.future.length
        ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) }
        : s,
    );
  }, []);

  /** Starts over from `value`, with nothing to undo: for a newer copy from the server. */
  const reset = useCallback((value: T) => {
    group.current = null;
    setState({ past: [], present: value, future: [] });
  }, []);

  return {
    present: state.present,
    reset,
    apply,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
