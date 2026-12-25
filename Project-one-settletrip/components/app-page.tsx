"use client";
import Link from "next/link"; import { usePathname } from "next/navigation";
import { ArrowLeft, Bot, CircleDollarSign, Compass, Home, MessageCircle, ReceiptText, Users, WalletCards, Plus } from "lucide-react";
import { GuestNotice } from "@/components/guest-notice";
import { ProfileMenu } from "@/components/profile-menu";
import { TripSelector } from "@/components/trip-selector";

const links = [["/", "Dashboard", WalletCards], ["/trips", "Trips", Compass], ["/expenses", "Expenses", ReceiptText], ["/settle", "Settle up", CircleDollarSign], ["/users", "People", Users], ["/assistant", "Assistant", Bot]] as const;
export function AppPage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  const pathname = usePathname(); const active = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const assistantHref = pathname === "/assistant" ? "/assistant" : `/assistant?from=${encodeURIComponent(pathname)}`;
  return <div className="inner-page"><aside className="page-rail"><Link href="/" className="rail-brand"><span className="brand-mark">S</span>SettleTrip</Link><nav>{links.map(([href, label, Icon]) => <Link href={href} key={href} className={active(href)?"active":undefined} aria-current={active(href)?"page":undefined}><Icon size={17} />{label}</Link>)}</nav><Link href="/" className="back-home"><ArrowLeft size={15} /> Back to dashboard</Link></aside><main className="page-main"><header className="shared-mobile-topbar"><Link href="/" className="mobile-brand"><span className="brand-mark">S</span>SettleTrip</Link><ProfileMenu /></header><div className="shared-desktop-profile"><ProfileMenu /></div><GuestNotice/><header className="page-main-head"><p className="eyebrow">SettleTrip workspace</p><h1>{title}</h1><p>{description}</p></header>{children}</main><Link href={assistantHref} className="floating-assistant" aria-label="Open SettleTrip Assistant"><MessageCircle size={18} /><span>Ask AI</span></Link><nav className="shared-bottom-nav"><Link href="/" className={active("/")?"active":undefined}><Home size={18}/>Home</Link><Link href="/trips" className={active("/trips")?"active":undefined}><Compass size={18}/>Trips</Link><Link href="/expenses" className={active("/expenses")?"active":undefined}><Plus size={21}/>Add</Link><Link href="/assistant" className={active("/assistant")?"active":undefined}><Bot size={18}/>AI</Link><Link href="/settle" className={active("/settle")?"active":undefined}><CircleDollarSign size={18}/>Settle</Link></nav></div>;
}
