import { supabase } from "../lib/supabase";

export interface ChatMessage {
  id?: string;
  user_id?: string | null;
  guest_id?: string | null;
  session_id: string;
  role: "ai" | "user";
  content: string;
  message_type?: "text" | "cards" | "action" | "shuffle" | "talisman_suggestion" | "talisman_view" | "guest_save";
  cards?: Array<{ name: string; image: string }> | null;
  interpretation?: string | null;
  created_at?: string;
}

export interface ChatSession {
  session_id: string;
  first_message: string;
  last_message_at: string;
  message_count: number;
}

export const chatService = {
  async saveMessage(message: ChatMessage) {
    const { data, error } = await supabase
      .from("chat_history")
      .insert({
        ...message,
        user_id: message.user_id || null,
        guest_id: message.guest_id || null,
        message_type: message.message_type || "text",
        cards: message.cards || null,
        interpretation: message.interpretation || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateMessageInterpretation(messageId: string, interpretation: string) {
    const { data, error } = await supabase.from("chat_history").update({ interpretation }).eq("id", messageId).select().single();
    if (error) throw error;
    return data;
  },

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    const { data, error } = await supabase.from("chat_history").select("*").eq("session_id", sessionId).order("created_at", { ascending: true });
    if (error) throw error;
    return (data || []) as ChatMessage[];
  },

  async getUserChatHistory(sessionId: string, userId: string): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from("chat_history")
      .select("*")
      .eq("session_id", sessionId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return (data || []) as ChatMessage[];
  },

  async getUserSessions(userId: string): Promise<ChatSession[]> {
    const { data, error } = await supabase
      .from("chat_history")
      .select("session_id, content, created_at")
      .eq("user_id", userId)
      .eq("role", "user")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const sessionMap = new Map<string, ChatSession>();
    for (const message of (data || []) as Array<{ session_id: string; content: string; created_at: string }>) {
      const existing = sessionMap.get(message.session_id);
      if (!existing) {
        sessionMap.set(message.session_id, {
          session_id: message.session_id,
          first_message: message.content.substring(0, 50) + (message.content.length > 50 ? "..." : ""),
          last_message_at: message.created_at,
          message_count: 1,
        });
      } else {
        existing.message_count += 1;
      }
    }

    return Array.from(sessionMap.values());
  },

  async getRecentHistory(identifier: { userId?: string; guestId?: string }): Promise<ChatMessage[]> {
    let query = supabase.from("chat_history").select("*");

    if (identifier.userId) {
      query = query.eq("user_id", identifier.userId);
    } else if (identifier.guestId) {
      query = query.eq("guest_id", identifier.guestId);
    } else {
      return [];
    }

    const { data, error } = await query.order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    return (data || []) as ChatMessage[];
  },
};
