export type Metal = "gold_24k" | "gold_22k" | "gold_18k" | "silver";

export type MetalRates = {
  gold_24k_buy: number; gold_24k_sell: number;
  gold_22k_buy: number; gold_22k_sell: number;
  gold_18k_buy: number; gold_18k_sell: number;
  silver_buy: number; silver_sell: number;
  gold_24k_daily?: number | null;
  gold_22k_daily?: number | null;
  gold_18k_daily?: number | null;
  silver_daily?: number | null;
  updated_at?: string;
};

export const METALS: { key: Metal; label: string }[] = [
  { key: "gold_24k", label: "Gold 24K" },
  { key: "gold_22k", label: "Gold 22K" },
  { key: "gold_18k", label: "Gold 18K" },
  { key: "silver", label: "Silver" },
];

export const metalLabel = (m: string) => METALS.find((x) => x.key === m)?.label ?? m;

/** Customer price = weight (g) × today's selling rate per gram for the metal + making charge. */
export function productPrice(rates: MetalRates, metal: Metal, weightG: number, makingCharge: number): number {
  const rate = Number(rates[`${metal}_sell`]) || 0;
  return Math.round(rate * Number(weightG) + Number(makingCharge));
}

/** Value of metal at a given rate per gram. */
export function metalValue(ratePerGram: number, weightG: number): number {
  return Math.round(Number(ratePerGram) * Number(weightG));
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
