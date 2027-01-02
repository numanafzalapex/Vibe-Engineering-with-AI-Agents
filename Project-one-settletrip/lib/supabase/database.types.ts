export type Database = {
  public: {
    Tables: {
      profiles: { Row: { id: string; full_name: string; email: string | null; phone: string | null; default_currency: string; created_at: string }; Insert: { id?: string; full_name: string; email?: string | null; phone?: string | null; default_currency?: string }; Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]> };
      trips: { Row: { id: string; name: string; description: string | null; origin: string | null; destination: string | null; currency: string; start_date: string; end_date: string; status: "open" | "settled"; created_by: string; created_at: string }; Insert: { id?: string; name: string; description?: string | null; origin?: string | null; destination?: string | null; currency?: string; start_date: string; end_date: string; status?: "open" | "settled"; created_by: string }; Update: Partial<Database["public"]["Tables"]["trips"]["Insert"]> };
    };
  };
};
