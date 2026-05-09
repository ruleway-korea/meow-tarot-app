import { mapStoreProductToCreditPackage } from "./product-mapper";

export type AndroidPurchase = {
  productId: string;
  purchaseToken: string;
  packageName?: string;
  orderId?: string;
  transactionId?: string;
  purchaseTime?: number;
  acknowledged?: boolean;
};

export type AndroidVerificationPayload = {
  platform: "android";
  packageId: string;
  productId: string;
  purchaseToken: string;
  orderId: string | null;
  transactionId: string | null;
  purchasedAt: string | null;
  acknowledged: boolean;
  credits: number;
};

export function normalizeAndroidPurchaseForVerification(
  purchase: AndroidPurchase,
): AndroidVerificationPayload {
  const mappedPackage = mapStoreProductToCreditPackage({
    productId: purchase.productId,
    title: purchase.productId,
    price: "",
  });

  return {
    platform: "android",
    packageId: purchase.packageName ?? "com.meowtarot.app",
    productId: purchase.productId,
    purchaseToken: purchase.purchaseToken,
    orderId: purchase.orderId ?? null,
    transactionId: purchase.transactionId ?? null,
    purchasedAt: purchase.purchaseTime ? new Date(purchase.purchaseTime).toISOString() : null,
    acknowledged: purchase.acknowledged ?? false,
    credits: mappedPackage.credits,
  };
}
