import type { Metadata } from "next";
import "./globals.css";
import { AuthSessionProvider } from "@/components/auth-session";

export const metadata: Metadata = { title: "SettleTrip", description: "Shared trip expenses, made clear." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `(() => { try { const saved = localStorage.getItem('settletrip-theme'); const theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dataset.theme = theme; } catch (_) {} })()` }} /></head><body><AuthSessionProvider>{children}</AuthSessionProvider></body></html>;
}
