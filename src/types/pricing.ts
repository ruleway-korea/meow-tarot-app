import { CREDIT_PACKAGES } from "@/constants/credit-packages";

export type CreditPackageId = (typeof CREDIT_PACKAGES)[number]["id"];

export type CreditPackageOption = (typeof CREDIT_PACKAGES)[number];

export interface CreditBalance {
  free: number;
  paid: number;
}

export interface CreditCostSummary {
  dailyFreeCredits: number;
  adRewardCredits: number;
  singleCardCost: number;
  threeCardCost: number;
  monthlyReadingCost: number;
  monthlyReadingExtraCost: number;
  yearlyReadingCost: number;
  talismanGenerationCost: number;
}
