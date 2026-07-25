import { createApiClient, type ApiClient } from "../lib/api/client";
import { getAppEnv } from "../lib/env";

export type PurchaseVerificationRequest = {
  userId?: string;
  guestId?: string;
  packageId: string;
  transactionId: string;
  productId: string;
  purchaseToken?: string;
  amount: number;
  credits: number;
  currency: string;
  platform: "android" | "ios" | "web";
};

export type PurchaseVerificationResponse = {
  success: boolean;
  alreadyProcessed: boolean;
  credits?: {
    free_credits: number;
    paid_credits: number;
  };
};

function createDefaultClient(): ApiClient {
  const env = getAppEnv();
  return createApiClient({
    baseUrl: env.apiBaseUrl,
    apiKey: env.appApiKey,
  });
}

export function createPurchaseApi(client: ApiClient = createDefaultClient()) {
  return {
    verifyAndApplyPurchase(request: PurchaseVerificationRequest) {
      return client.post<PurchaseVerificationResponse>("/api/payments/process", {
        userId: request.userId,
        guestId: request.guestId,
        packageId: request.packageId,
        transactionId: request.transactionId,
        productId: request.productId,
        purchaseToken: request.purchaseToken,
        amount: request.amount,
        credits: request.credits,
        currency: request.currency,
        platform: request.platform,
        status: "completed",
      });
    },
  };
}

export const purchaseApi = createPurchaseApi();
