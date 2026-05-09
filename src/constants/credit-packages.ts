export interface CreditPackage {
  id: string;
  price: number;
  credits: number;
  label?: string;
  popular?: boolean;
}

export const CREDIT_PACKAGES = [
  { id: "1usd", price: 1, credits: 1000 },
  { id: "2usd", price: 2, credits: 2000 },
  { id: "3usd", price: 3, credits: 3000 },
  { id: "5usd", price: 5, credits: 5000, popular: true },
  { id: "10usd", price: 10, credits: 11000, label: "+10%" },
  { id: "20usd", price: 20, credits: 22000, label: "+10%" },
  { id: "30usd", price: 30, credits: 33000, label: "+10%" },
  { id: "50usd", price: 50, credits: 60000, label: "+20%" },
  { id: "100usd", price: 100, credits: 125000, label: "+25%" },
] as const satisfies readonly CreditPackage[];
