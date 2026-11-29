import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { MetalRates, Metal } from "./pricing";

// Public pages must still render when a preview lacks browser-side credentials.
export function browserHasSupabase() {
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url?.trim() || !key?.trim()) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

export const productColumns =
  "id,name,section,image_url,metal,weight_g,sort_order,created_at,sku,description,collection,video_url,publication_status,availability,featured,new_arrival";
const legacyProductColumns =
  "id,name,section,image_url,metal,weight_g,making_charge,sort_order,created_at";

export type Product = {
  id: string;
  name: string;
  section: string;
  image_url: string;
  metal: Metal;
  weight_g: number;
  making_charge?: number;
  sort_order: number;
  created_at: string;
  sku?: string | null;
  description?: string | null;
  collection?: string | null;
  video_url?: string | null;
  publication_status?: string;
  availability?: string;
  featured?: boolean;
  new_arrival?: boolean;
};

export type PublicRates = Pick<MetalRates, `${Metal}_sell` | "updated_at">;

export function useRates() {
  return useQuery({
    queryKey: ["metal_rates", "admin"],
    queryFn: async () => {
      const result = await supabase.rpc("admin_store_rates").single();
      if (!result.error) return result.data as MetalRates;
      if (!["42883", "PGRST202"].includes(result.error.code)) throw result.error;
      const { data, error } = await supabase.from("metal_rates").select("*").eq("id", 1).single();
      if (error) throw error;
      return data as MetalRates;
    },
  });
}

function retryPublicQuery(failureCount: number) {
  return browserHasSupabase() && failureCount < 2;
}

export function usePublicRates() {
  return useQuery({
    queryKey: ["metal_rates", "public"],
    retry: retryPublicQuery,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("metal_rates")
        .select("gold_24k_sell,gold_22k_sell,gold_18k_sell,silver_sell,updated_at")
        .eq("id", 1)
        .single();
      if (error) throw error;
      return data as PublicRates;
    },
  });
}

export function useProducts(admin = false) {
  return useQuery({
    queryKey: ["products", admin ? "admin" : "public"],
    retry: retryPublicQuery,
    queryFn: async () => {
      const table = () => supabase.from("products");
      const request = table()
        .select(productColumns)
        .order("sort_order")
        .order("created_at")
        .order("id");
      const result = await (admin ? request : request.eq("publication_status", "published"));
      if (!result.error) return (result.data ?? []) as Product[];
      if (result.error.code !== "42703") throw result.error;
      const legacy = await table()
        .select(legacyProductColumns)
        .order("sort_order")
        .order("created_at")
        .order("id");
      if (legacy.error) throw legacy.error;
      return (legacy.data ?? []) as Product[];
    },
  });
}

export function useStorefrontContent() {
  return useQuery({
    queryKey: ["storefront_content"],
    retry: retryPublicQuery,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("storefront_content")
        .select("content_key,title,body,media_url");
      if (error && !["42P01", "PGRST205"].includes(error.code)) throw error;
      return Object.fromEntries((data ?? []).map((entry) => [entry.content_key, entry]));
    },
  });
}

/** Refreshes rates and products the moment the admin changes them. */
export function useLiveUpdates() {
  const qc = useQueryClient();
  useEffect(() => {
    if (!browserHasSupabase()) return;
    const ch = supabase
      .channel(`live-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "metal_rates" }, () => {
        void qc.invalidateQueries({ queryKey: ["metal_rates"] });
        void qc.invalidateQueries({ queryKey: ["product-estimates"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
        void qc.invalidateQueries({ queryKey: ["products"] });
        void qc.invalidateQueries({ queryKey: ["product-estimates"] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);
}

export const ADMIN_EMAIL_DOMAIN = "srs.local";
export const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@${ADMIN_EMAIL_DOMAIN}`;
