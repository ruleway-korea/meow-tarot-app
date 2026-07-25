import { Alert } from "react-native";
import { useAuthStore } from "../stores/auth-store";
import { authService } from "./auth-service";

export interface IAPProduct {
  id: string;
  credits: number;
  price: string;
  currency: string;
  amount: number;
}

class IAPService {
  private isSimulationMode: boolean = true; // Set to true for developer sandbox testing

  /**
   * Set the payment mode (Simulation vs Production IAP)
   */
  public setSimulationMode(enabled: boolean) {
    this.isSimulationMode = enabled;
  }

  /**
   * Check if simulation mode is active
   */
  public getSimulationMode(): boolean {
    return this.isSimulationMode;
  }

  /**
   * Initialize IAP (for react-native-iap)
   */
  public async initialize(): Promise<boolean> {
    if (this.isSimulationMode) {
      console.log("[IAP Service] Initialized in Simulation mode.");
      return true;
    }
    
    try {
      // Lazy load react-native-iap dynamically to prevent crashes on configurations where native modules aren't linked.
      const RNIAP = require("react-native-iap");
      await RNIAP.initConnection();
      console.log("[IAP Service] Initialized production connection.");
      return true;
    } catch (err) {
      console.error("[IAP Service] Production IAP initialization failed, fallback to simulation:", err);
      this.isSimulationMode = true;
      return true;
    }
  }

  /**
   * Purchase credits
   */
  public async purchaseProduct(product: IAPProduct): Promise<{ success: boolean; transactionId?: string; error?: string }> {
    const user = useAuthStore.getState().user;
    const userId = user?.id ?? null;
    const guestId = userId ? null : await authService.getGuestId();

    if (!userId && !guestId) {
      return { success: false, error: "No user identifier" };
    }

    if (this.isSimulationMode) {
      return this.simulatePurchase(product, userId, guestId);
    }

    try {
      const RNIAP = require("react-native-iap");
      console.log(`[IAP Service] Requesting IAP purchase for product: ${product.id}`);
      const purchase = await RNIAP.requestPurchase({ sku: product.id });
      
      // Send receipt validation request to Supabase payment-process Edge Function
      const success = await this.verifyPurchaseOnSupabase({
        userId,
        guestId,
        amount: product.amount,
        credits: product.credits,
        transactionId: purchase.transactionId ?? `native_${Date.now()}`,
        status: "COMPLETED",
        currency: product.currency,
      });

      if (success) {
        await RNIAP.finishTransaction({ purchase, isConsumable: true });
        return { success: true, transactionId: purchase.transactionId };
      } else {
        return { success: false, error: "Validation failed on server" };
      }
    } catch (err: any) {
      console.error("[IAP Service] Purchase failed:", err);
      return { success: false, error: err.message ?? "Purchase failed" };
    }
  }

  /**
   * Simulates an in-app purchase flow
   */
  private async simulatePurchase(
    product: IAPProduct,
    userId: string | null,
    guestId: string | null
  ): Promise<{ success: boolean; transactionId?: string; error?: string }> {
    return new Promise((resolve) => {
      Alert.alert(
        "🔮 가상 인앱 결제 (테스트)",
        `[개발자 샌드박스 테스트]\n상품명: ${product.credits} 코인\n금액: ${product.price}\n\n이 결제는 가상 결제이며 실제 비용이 청구되지 않습니다. 승인하시겠습니까?`,
        [
          {
            text: "취소",
            onPress: () => resolve({ success: false, error: "User cancelled simulation" }),
            style: "cancel",
          },
          {
            text: "승인",
            onPress: async () => {
              const fakeTxId = `sim_tx_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
              
              // Call Supabase Edge Function to award credits
              const success = await this.verifyPurchaseOnSupabase({
                userId,
                guestId,
                amount: product.amount,
                credits: product.credits,
                transactionId: fakeTxId,
                status: "COMPLETED",
                currency: product.currency,
              });

              if (success) {
                resolve({ success: true, transactionId: fakeTxId });
              } else {
                resolve({ success: false, error: "Edge function failed to grant coins" });
              }
            },
          },
        ]
      );
    });
  }

  /**
   * Calls the payment-process Supabase Edge Function to award credits
   */
  private async verifyPurchaseOnSupabase(payload: {
    userId: string | null;
    guestId: string | null;
    amount: number;
    credits: number;
    transactionId: string;
    status: string;
    currency: string;
  }): Promise<boolean> {
    try {
      // Get auth token if signed in
      const session = useAuthStore.getState().session;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      
      // Add Authorization header if active user session exists
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      // Use env variables for Supabase REST endpoint
      const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        console.error("[IAP Service] Supabase public keys missing in environment configuration.");
        return false;
      }

      headers["apikey"] = SUPABASE_ANON_KEY;

      const response = await fetch(`${SUPABASE_URL}/functions/v1/payment-process`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[IAP Service] Supabase Edge Function returned error status:", response.status, errorText);
        return false;
      }

      const data = await response.json();
      return data.success === true;
    } catch (err) {
      console.error("[IAP Service] Network error during Supabase verification:", err);
      return false;
    }
  }
}

export const iapService = new IAPService();
