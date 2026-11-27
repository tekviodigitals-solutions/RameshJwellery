import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { MetalRates, Metal } from "./pricing";

export type Product = {
  id: string; name: string; section: string; image_url: string;
  metal: Metal; weight_g: number; making_charge: number; sort_order: number;
};

export function useRates() {
  return useQuery({
    queryKey: ["metal_rates"],
    queryFn: async () => {
      const { data, error } = await supabase.from("metal_rates").select("*").eq("id", 1).single();
      if (error) throw error;
      return data as unknown as MetalRates;
    },
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("sort_order").order("created_at");
      if (error) throw error;
      return (data ?? []) as unknown as Product[];
    },
  });
}

/** Refreshes rates and products the moment the admin changes them. */
export function useLiveUpdates() {
  const qc = useQueryClient();
  useEffect(() => {
    const ch = supabase
      .channel(`live-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "metal_rates" }, () =>
        qc.invalidateQueries({ queryKey: ["metal_rates"] }))
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () =>
        qc.invalidateQueries({ queryKey: ["products"] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);
}

export const ADMIN_EMAIL_DOMAIN = "srs.local";
export const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@${ADMIN_EMAIL_DOMAIN}`;
