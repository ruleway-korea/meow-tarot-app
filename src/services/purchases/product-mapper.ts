import { CREDIT_PACKAGES } from "../../constants/credit-packages";
import type { CreditPackageOption } from "../../types/pricing";

export type StoreProduct = {
  productId: string;
  title: string;
  description?: string;
  price: string;
  priceAmountMicros?: number;
  currencyCode?: string;
};

export type MappedStoreProduct = CreditPackageOption & {
  packageId: CreditPackageOption["id"];
  displayPrice: string;
  storeProductId: string;
  description: string;
  currencyCode: string;
  label?: string;
  popular?: boolean;
};

export function mapStoreProductToCreditPackage(product: StoreProduct): MappedStoreProduct {
  const matchedPackage = CREDIT_PACKAGES.find((pkg) => pkg.id === product.productId);

  if (!matchedPackage) {
    throw new Error(`Unknown store product: ${product.productId}`);
  }

  return {
    ...matchedPackage,
    packageId: matchedPackage.id,
    displayPrice: product.price,
    storeProductId: product.productId,
    description: product.description ?? product.title,
    currencyCode: product.currencyCode ?? "USD",
  };
}
