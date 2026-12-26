"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, CircleDollarSign, Compass, Home, Plus, ReceiptText, Users, WalletCards } from "lucide-react";
import { ProfileMenu } from "@/components/profile-menu";

const links = [["/", "Dashboard", WalletCards], ["/trips", "Trips", Compass], ["/expenses", "Expenses", ReceiptText], ["/settle", "Settle up", CircleDollarSign], ["/users", "People", Users], ["/assistant", "Assistant", Bot]] as const;

export function SiteNavigation() {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const items = links.map(([href, label, Icon]) => <Link href={href} key={href} className={active(href) ? "active" : undefined} aria-current={active(href) ? "page" : undefined}><Icon size={17}/><span>{label}</span></Link>);
  return <><header className="site-navigation"><div className="site-nav-inner"><Link href="/" className="site-nav-brand"><span className="brand-mark">S</span><span>SettleTrip</span></Link><div className="site-nav-profile"><ProfileMenu/></div></div></header><aside className="desktop-side-nav"><p>Workspace</p><nav aria-label="Primary navigation">{items}</nav></aside><nav className="shared-bottom-nav" aria-label="Mobile navigation"><Link href="/" className={active("/") ? "active" : undefined}><Home size={18}/>Home</Link><Link href="/trips" className={active("/trips") ? "active" : undefined}><Compass size={18}/>Trips</Link><Link href="/expenses" className={active("/expenses") ? "active" : undefined}><Plus size={21}/>Add</Link><Link href="/assistant" className={active("/assistant") ? "active" : undefined}><Bot size={18}/>AI</Link><Link href="/settle" className={active("/settle") ? "active" : undefined}><CircleDollarSign size={18}/>Settle</Link></nav></>;
}
