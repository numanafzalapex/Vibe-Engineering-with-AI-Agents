import { connection } from "next/server";
import { KanbanBoard } from "@/components/KanbanBoard";
import { toISODate } from "@/lib/dates";

/** Single-route app: render per request so due dates are relative to the actual day. */
export const instant = false;

export default async function HomePage() {
  await connection();
  return <KanbanBoard today={toISODate(new Date())} />;
}
