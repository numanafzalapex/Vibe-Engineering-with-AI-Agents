"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { SiteNavigation } from "@/components/site-navigation";
import { TripSelector } from "@/components/trip-selector";

export function AppPage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const assistantHref = pathname === "/assistant" ? "/assistant" : `/assistant?from=${encodeURIComponent(pathname)}`;
  return <div className="site-shell"><SiteNavigation/><main className="site-shell-content"><div style={{ marginTop: 0, marginBottom: "12px" }}><TripSelector/></div><div className="page-main" style={{ paddingTop: "8px" }}><header className="page-main-head"><h1>{title}</h1><p>{description}</p></header>{children}</div></main>{pathname !== "/assistant" && <Link href={assistantHref} className="floating-assistant" aria-label="Open SettleTrip Assistant"><MessageCircle size={18}/><span>Ask AI</span></Link>}</div>;
}
