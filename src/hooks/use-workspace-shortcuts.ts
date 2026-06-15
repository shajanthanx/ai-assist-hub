import { useEffect, useRef } from "react";

export interface WorkspaceShortcutHandlers {
  onPalette: () => void;
  onNew?: () => void;
  onToggleSidebar?: () => void;
  onToggleVersions?: () => void;
  onSave?: () => void;
  onEscape?: () => void;
}

/**
 * Global workspace keyboard shortcuts. Bound once; reads the latest handlers
 * through a ref so callers don't need to memoize.
 *
 * ⌘/Ctrl+K palette · ⌘N new · ⌘B sidebar · ⌘S save · ⌘⇧H history · Esc close
 */
export function useWorkspaceShortcuts(handlers: WorkspaceShortcutHandlers) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const h = ref.current;

      if (e.key === "Escape") {
        h.onEscape?.();
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === "k") {
        e.preventDefault();
        h.onPalette();
      } else if (key === "b") {
        e.preventDefault();
        h.onToggleSidebar?.();
      } else if (key === "s") {
        e.preventDefault();
        h.onSave?.();
      } else if (key === "n" && !e.shiftKey) {
        e.preventDefault();
        h.onNew?.();
      } else if (e.shiftKey && key === "h") {
        e.preventDefault();
        h.onToggleVersions?.();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
