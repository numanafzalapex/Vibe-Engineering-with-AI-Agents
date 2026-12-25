import Link from "next/link";
import { ArrowLeft, Bot, CircleDollarSign, Compass, Home, ReceiptText, Users, WalletCards } from "lucide-react";
import { GuestNotice } from "@/components/guest-notice";

const links = [["/", "Dashboard", WalletCards], ["/trips", "Trips", Compass], ["/expenses", "Expenses", ReceiptText], ["/settle", "Settle up", CircleDollarSign], ["/users", "People", Users], ["/assistant", "Assistant", Bot]] as const;
export function AppPage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <div className="inner-page"><aside className="page-rail"><Link href="/" className="rail-brand"><span className="brand-mark">S</span>SettleTrip</Link><nav>{links.map(([href, label, Icon]) => <Link href={href} key={href}><Icon size={17} />{label}</Link>)}</nav><Link href="/" className="back-home"><ArrowLeft size={15} /> Back to dashboard</Link></aside><main className="page-main"><GuestNotice/><header className="page-main-head"><p className="eyebrow">SettleTrip workspace</p><h1>{title}</h1><p>{description}</p></header>{children}</main></div>;
}
