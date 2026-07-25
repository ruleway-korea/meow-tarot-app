import { supabase } from "../lib/supabase";

export interface Talisman {
  id: string;
  user_id?: string | null;
  guest_id?: string | null;
  image_url: string;
  title: string;
  explanation: string;
  seed_text?: string | null;
  locale?: string;
  source_type?: "standalone" | "counseling";
  created_at?: string;
}

export interface SaveTalismanParams {
  userId?: string | null;
  guestId?: string | null;
  imageUrl: string;
  title: string;
  explanation: string;
  seedText?: string;
  locale?: string;
  sourceType?: "standalone" | "counseling";
}

export const talismanService = {
  async saveTalisman(params: SaveTalismanParams): Promise<Talisman> {
    const { data, error } = await supabase
      .from("talismans")
      .insert({
        user_id: params.userId || null,
        guest_id: params.guestId || null,
        image_url: params.imageUrl,
        title: params.title,
        explanation: params.explanation,
        seed_text: params.seedText || null,
        locale: params.locale || "ko",
        source_type: params.sourceType || "standalone",
      })
      .select()
      .single();

    if (error) throw error;
    return data as Talisman;
  },

  async getUserTalismans(identifier: { userId?: string; guestId?: string }): Promise<Talisman[]> {
    let query = supabase.from("talismans").select("*");

    if (identifier.userId) {
      query = query.eq("user_id", identifier.userId);
    } else if (identifier.guestId) {
      query = query.eq("guest_id", identifier.guestId);
    } else {
      return [];
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []) as Talisman[];
  },

  async getTalismanById(id: string): Promise<Talisman | null> {
    const { data, error } = await supabase.from("talismans").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return (data as Talisman | null) || null;
  },
};
