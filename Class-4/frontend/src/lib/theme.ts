import type { ThemeMode } from "@/types/kanban";

/** Resolve the current system color-scheme preference safely. */
export function getSystemTheme(): ThemeMode {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Subscribe to OS color-scheme preference changes for useSyncExternalStore. */
export function subscribeSystemTheme(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Apply the color-scheme override to <meta name="color-scheme"> without persistence. */
export function applyColorSchemeMeta(mode: ThemeMode | "system"): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;
  meta.content = mode === "system" ? "light dark" : mode;
}
