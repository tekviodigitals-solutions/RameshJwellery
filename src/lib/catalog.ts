import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { Product } from "@/lib/live-data";
import { brand, whatsapp } from "@/lib/storefront";

const storageKey = "srs-favourites";
export const pricesEnabled = import.meta.env["VITE_SHOW_PRODUCT_PRICES"] !== "false";

export function useFavourites() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(saved)) setIds(saved.filter((id): id is string => typeof id === "string"));
    } catch {
      /* The page still works when storage is unavailable. */
    }
  }, []);

  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    setIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Keep the current selection in memory. */
    }
  }

  return { ids, toggle };
}

export function productWhatsApp(product: Product) {
  const reference = product.sku || product.id;
  const url = `${brand.canonical}/jewellery/${encodeURIComponent(product.id)}`;
  return whatsapp(
    `Hi Soni Ramesh, could you confirm the price and availability of ${product.name} (ref. ${reference})? ${url}`,
  );
}

export type Estimate = Database["public"]["Functions"]["storefront_estimates"]["Returns"][number];

export function useEstimates(products: Product[]) {
  const ids = products
    .filter((product) => product.making_charge === undefined)
    .map((product) => product.id);
  return useQuery({
    enabled: pricesEnabled && ids.length > 0,
    queryKey: ["product-estimates", ids],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("storefront_estimates", { item_ids: ids });
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((estimate) => [estimate.product_id, estimate]));
    },
  });
}
