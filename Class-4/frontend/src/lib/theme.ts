import type { ThemePreference } from "@/types/kanban";

/** Apply the theme preference to <meta name="color-scheme"> without persistence. */
export function applyColorSchemeMeta(preference: ThemePreference): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;
  meta.content = preference === "system" ? "light dark" : preference;
}
