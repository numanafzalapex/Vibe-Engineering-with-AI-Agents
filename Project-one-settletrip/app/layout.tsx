import type { Metadata } from "next";
import type { Viewport } from "next";
import "./globals.css";
import { AuthSessionProvider } from "@/components/auth-session";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";

export const metadata: Metadata = { title: "SettleTrip", description: "Shared trip expenses, made clear.", manifest: "/manifest.webmanifest", icons: { icon: "/icon-192.svg", apple: "/icon-192.svg" }, appleWebApp: { capable: true, title: "SettleTrip", statusBarStyle: "default" } };
export const viewport: Viewport = { themeColor: "#d95c4d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `(() => { try { const saved = localStorage.getItem('settletrip-theme'); const theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dataset.theme = theme; } catch (_) {} })()` }} /></head><body><AuthSessionProvider><ServiceWorkerRegistration />{children}</AuthSessionProvider></body></html>;
}
