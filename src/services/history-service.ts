import { supabase } from "../lib/supabase";
import type { ReadingHistoryRecord, UnifiedHistoryPage } from "../types/history";

type DbReadingHistory = {
  id?: string;
  user_id?: string | null;
  guest_id?: string | null;
  question?: string;
  theme?: string;
  reading_type: string;
  cards: unknown[];
  interpretation_summary?: string;
  result_image_url?: string;
  created_at?: string;
};

function toDbReadingHistory(record: ReadingHistoryRecord): DbReadingHistory {
  return {
    id: record.id,
    user_id: record.userId ?? null,
    guest_id: record.guestId ?? null,
    question: record.question,
    theme: record.theme,
    reading_type: record.readingType,
    cards: record.cards,
    interpretation_summary: record.interpretationSummary,
    result_image_url: record.resultImageUrl,
    created_at: record.createdAt,
  };
}

export const historyService = {
  async getUnifiedHistory({ userId, page = 0, pageSize = 20 }: { userId: string; page?: number; pageSize?: number }): Promise<UnifiedHistoryPage> {
    const offset = page * pageSize;
    const { data: historyData, error: historyError } = await supabase.rpc("get_unified_history", {
      p_user_id: userId,
      p_limit: pageSize,
      p_offset: offset,
    });

    if (historyError) throw historyError;

    const { data: countData, error: countError } = await supabase.rpc("get_unified_history_count", {
      p_user_id: userId,
    });

    if (countError) throw countError;

    const totalCount = typeof countData === "number" ? countData : 0;

    return {
      history: ((historyData as any[]) || []).map((item) => ({
        id: item.out_id,
        type: item.out_type,
        title: item.out_title,
        subtitle: item.out_subtitle,
        createdAt: item.out_created_at,
        data: item.out_data,
      })),
      totalCount,
      hasMore: offset + pageSize < totalCount,
      currentPage: page,
    };
  },

  async saveReading(record: ReadingHistoryRecord) {
    const { data, error } = await supabase.from("reading_history").insert([toDbReadingHistory(record)]).select().single();
    if (error) throw error;
    return data;
  },

  async updateReading(id: string, record: Partial<ReadingHistoryRecord>) {
    const { data, error } = await supabase.from("reading_history").update(toDbReadingHistory(record as ReadingHistoryRecord)).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  async getHistory({ userId = null, page = 0, pageSize = 10 }: { userId?: string | null; page?: number; pageSize?: number }) {
    let query = supabase.from("reading_history").select("*", { count: "exact" });
    query = userId ? query.eq("user_id", userId) : query.is("user_id", null);

    const { data, error, count } = await query.order("created_at", { ascending: false }).range(page * pageSize, (page + 1) * pageSize - 1);
    if (error) throw error;

    return {
      history: data || [],
      totalCount: count || 0,
      hasMore: count ? (page + 1) * pageSize < count : false,
    };
  },
};
