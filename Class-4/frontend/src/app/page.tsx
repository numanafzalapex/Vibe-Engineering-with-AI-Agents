import { connection } from "next/server";
import { AuthGate } from "@/components/AuthGate";
import { toISODate } from "@/lib/dates";

/** Single-route app: render per request so due dates are relative to the actual day. */
export const instant = false;

export default async function HomePage() {
  await connection();
  return <AuthGate today={toISODate(new Date())} />;
}
