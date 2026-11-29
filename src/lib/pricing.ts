export type Metal = "gold_24k" | "gold_22k" | "gold_18k" | "silver";

export type MetalRates = {
  gold_24k_buy: number;
  gold_24k_sell: number;
  gold_22k_buy: number;
  gold_22k_sell: number;
  gold_18k_buy: number;
  gold_18k_sell: number;
  silver_buy: number;
  silver_sell: number;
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

type SellingRates = Pick<MetalRates, `${Metal}_sell`>;

function scaled(value: number, scale: number) {
  if (
    value == null ||
    !Number.isFinite(Number(value)) ||
    Number(value) < 0 ||
    Number(value) >= 100_000_000
  )
    return null;
  return BigInt(Number(value).toFixed(scale).replace(".", ""));
}

export function availableSellingRate(value: number | null | undefined): value is number {
  return (
    value != null &&
    Number.isFinite(Number(value)) &&
    Number(value) > 0 &&
    Number(value) < 100_000_000
  );
}

/** A pre-tax store estimate using paise and milligrams, rounded once to paise. */
export function productPrice(
  rates: SellingRates,
  metal: Metal,
  weightG: number,
  makingCharge: number,
): number | null {
  const sellingRate = rates[`${metal}_sell`];
  if (!availableSellingRate(sellingRate) || Number(weightG) <= 0) return null;
  const paise = scaled(sellingRate, 2);
  const milligrams = scaled(weightG, 3);
  const making = scaled(makingCharge, 2);
  if (paise === null || milligrams === null || milligrams === 0n || making === null) return null;
  const total = (paise * milligrams + 500n) / 1000n + making;
  return total <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(total) / 100 : null;
}

/** Value of metal at a given rate per gram. */
export function metalValue(ratePerGram: number, weightG: number): number {
  return Math.round(Number(ratePerGram) * Number(weightG));
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(n);
