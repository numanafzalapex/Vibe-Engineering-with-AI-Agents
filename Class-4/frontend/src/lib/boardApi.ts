import { supabase } from "@/lib/supabase";
import type { BoardState } from "@/types/kanban";

export async function loadBoard(userId: string) {
  const { data, error } = await supabase
    .from("board_states")
    .select("state")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return (data?.state as BoardState | undefined) ?? null;
}

export async function saveBoard(userId: string, state: BoardState) {
  const { error } = await supabase.from("board_states").upsert(
    { user_id: userId, state },
    { onConflict: "user_id" }
  );
  if (error) throw error;
}
