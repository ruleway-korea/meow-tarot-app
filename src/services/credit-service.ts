import { DAILY_FREE_CREDITS, AD_REWARD_CREDITS } from "../constants/credit-costs";
import { supabase } from "../lib/supabase";

export interface UserCredits {
  id?: string;
  user_id: string | null;
  guest_id: string | null;
  free_credits: number;
  paid_credits: number;
  last_free_reset: string;
  locale?: string;
}

type CreditIdentifier = {
  userId?: string;
  guestId?: string;
  locale?: string;
};

export const creditService = {
  async getCredits(identifier: CreditIdentifier): Promise<UserCredits> {
    const { userId, guestId, locale } = identifier;
    let query = supabase.from("user_credits").select("*");

    if (userId) {
      query = query.eq("user_id", userId);
    } else if (guestId) {
      query = query.eq("guest_id", guestId);
    } else {
      throw new Error("Missing identifier for credits");
    }

    const { data, error } = await query.maybeSingle();

    if (!data || error?.code === "PGRST116") {
      const { data: newData, error: insertError } = await supabase
        .from("user_credits")
        .insert({
          user_id: userId || null,
          guest_id: guestId || null,
          free_credits: DAILY_FREE_CREDITS,
          paid_credits: 0,
          locale: locale || "ko",
        })
        .select()
        .single();

      if (insertError) {
        if (insertError.code === "23505" || insertError.code === "409") {
          const { data: retryData, error: retryError } = await query.single();
          if (retryError) throw retryError;
          return this.checkAndResetFreeCredits(retryData as UserCredits);
        }

        throw insertError;
      }

      return newData as UserCredits;
    }

    if (error) throw error;
    return this.checkAndResetFreeCredits(data as UserCredits);
  },

  async checkAndResetFreeCredits(credits: UserCredits): Promise<UserCredits> {
    const lastReset = new Date(credits.last_free_reset);
    const now = new Date();

    if (lastReset.toDateString() === now.toDateString()) {
      return credits;
    }

    const { data, error } = await supabase
      .from("user_credits")
      .update({
        free_credits: DAILY_FREE_CREDITS,
        last_free_reset: now.toISOString(),
      })
      .eq("id", credits.id)
      .select()
      .single();

    if (error) throw error;
    return data as UserCredits;
  },

  async useCredits(
    identifier: { userId?: string; guestId?: string },
    amount: number,
    usageType?: "chat" | "talisman" | "daily" | "monthly" | "yearly",
  ): Promise<boolean> {
    const credits = await this.getCredits(identifier);
    const total = credits.free_credits + credits.paid_credits;

    if (total < amount) return false;

    let freeCredits = credits.free_credits;
    let paidCredits = credits.paid_credits;

    if (freeCredits >= amount) {
      freeCredits -= amount;
    } else {
      const remaining = amount - freeCredits;
      freeCredits = 0;
      paidCredits -= remaining;
    }

    const { error } = await supabase
      .from("user_credits")
      .update({ free_credits: freeCredits, paid_credits: paidCredits })
      .eq("id", credits.id);

    if (error) throw error;

    const descriptions: Record<string, string> = {
      chat: "Chat Consultation",
      talisman: "Talisman Generation",
      daily: "Daily Reading",
      monthly: "Monthly Reading",
      yearly: "Yearly Reading",
    };

    await supabase.from("coin_transactions").insert({
      user_id: identifier.userId || null,
      guest_id: identifier.guestId || null,
      type: "Use",
      amount: -amount,
      description: `${usageType ? descriptions[usageType] : "Tarot Card reading"} (${identifier.userId ? "User" : "Guest"})`,
    });

    return true;
  },

  async earnCreditsByAd(identifier: { userId?: string; guestId?: string }, provider = "monetag"): Promise<UserCredits> {
    const credits = await this.getCredits(identifier);
    const amount = AD_REWARD_CREDITS;

    const { data, error } = await supabase
      .from("user_credits")
      .update({ paid_credits: credits.paid_credits + amount })
      .eq("id", credits.id)
      .select()
      .single();

    if (error) throw error;

    await supabase.from("coin_transactions").insert({
      user_id: identifier.userId || null,
      guest_id: identifier.guestId || null,
      type: "Charge",
      amount,
      description: `Ad Reward (${identifier.userId ? "User" : "Guest"})`,
      provider,
      status: "completed",
    });

    return data as UserCredits;
  },

  async addChargeCredits(params: {
    userId?: string;
    guestId?: string;
    amount: number;
    description: string;
    provider: string;
    status: string;
    transaction_id?: string;
    raw_amount?: number;
    currency?: string;
  }): Promise<{ data: UserCredits | null; alreadyProcessed: boolean }> {
    if (params.transaction_id) {
      const { data: existingTx } = await supabase.from("coin_transactions").select("id").eq("transaction_id", params.transaction_id).maybeSingle();

      if (existingTx) {
        return {
          data: await this.getCredits({ userId: params.userId, guestId: params.guestId }),
          alreadyProcessed: true,
        };
      }
    }

    const credits = await this.getCredits({ userId: params.userId, guestId: params.guestId });
    const { data, error } = await supabase
      .from("user_credits")
      .update({ paid_credits: credits.paid_credits + params.amount })
      .eq("id", credits.id)
      .select()
      .single();

    if (error) throw error;

    await supabase.from("coin_transactions").insert({
      user_id: params.userId || null,
      guest_id: params.guestId || null,
      type: "Charge",
      amount: params.amount,
      description: params.description,
      provider: params.provider,
      status: params.status,
      transaction_id: params.transaction_id,
      raw_amount: params.raw_amount,
      currency: params.currency,
    });

    return { data: data as UserCredits, alreadyProcessed: false };
  },

  async migrateGuestData(guestId: string, userId: string, locale?: string) {
    const { data: guestCredits } = await supabase.from("user_credits").select("*").eq("guest_id", guestId).maybeSingle();
    const userCredits = await this.getCredits({ userId, locale });

    if (guestCredits) {
      await supabase
        .from("user_credits")
        .update({
          paid_credits: (guestCredits as UserCredits).paid_credits + userCredits.paid_credits,
          free_credits: Math.max((guestCredits as UserCredits).free_credits, userCredits.free_credits),
          locale: locale || (guestCredits as UserCredits).locale || userCredits.locale || "ko",
        })
        .eq("user_id", userId);

      await supabase.from("user_credits").delete().eq("guest_id", guestId);
    }

    await supabase.from("chat_history").update({ user_id: userId }).eq("guest_id", guestId);
    await supabase.from("talismans").update({ user_id: userId }).eq("guest_id", guestId);
    await supabase.from("reading_history").update({ user_id: userId }).eq("guest_id", guestId);
  },

  async getUserTransactions(params: { userId?: string; guestId?: string; type?: string; page?: number; pageSize?: number }) {
    const { userId, guestId, type, page = 0, pageSize = 20 } = params;
    let query = supabase.from("coin_transactions").select("*", { count: "exact" });

    if (userId) {
      query = query.eq("user_id", userId);
    } else if (guestId) {
      query = query.eq("guest_id", guestId);
    } else {
      return { transactions: [], hasMore: false, total: 0 };
    }

    if (type && type !== "all") {
      query = query.eq("type", type);
    }

    const { data, error, count } = await query.order("created_at", { ascending: false }).range(page * pageSize, (page + 1) * pageSize - 1);
    if (error) throw error;

    return {
      transactions: data || [],
      hasMore: count ? (page + 1) * pageSize < count : false,
      total: count || 0,
    };
  },
};
