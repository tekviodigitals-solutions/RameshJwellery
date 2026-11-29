import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRates, useLiveUpdates } from "@/lib/live-data";
import { METALS, metalValue, inr, type Metal } from "@/lib/pricing";
import {
  ContentPanel,
  EnquiriesPanel,
  OperationsSummary,
  ProductsPanel,
  RateHistory,
} from "@/components/store-admin";
import { CustomerActivity } from "@/components/customer-activity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Soni Rameshchandra & Sons" },
      { name: "description", content: "Manage rates, products and silver craftsmanship requests." },
      { property: "og:title", content: "Admin Dashboard — Soni Rameshchandra & Sons" },
      {
        property: "og:description",
        content: "Manage rates, products and silver craftsmanship requests.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  useLiveUpdates();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <main className="min-h-screen bg-secondary">
      <header className="bg-deep text-deep-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="font-serif text-xl">Soni Rameshchandra &amp; Sons</p>
            <p className="eyebrow text-[0.6rem] opacity-80">Admin Panel</p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="eyebrow text-[0.65rem] hover:text-accent">
              View website
            </Link>
            <Button variant="outline" size="sm" onClick={signOut} className="text-foreground">
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Tabs defaultValue="rates">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-auto">
            <TabsTrigger className="min-h-10" value="rates">
              Today's Rates
            </TabsTrigger>
            <TabsTrigger className="min-h-10" value="products">
              Products & Photos
            </TabsTrigger>
            <TabsTrigger className="min-h-10" value="silver">
              Enquiries
            </TabsTrigger>
            <TabsTrigger className="min-h-10" value="content">
              Website Content
            </TabsTrigger>
            <TabsTrigger className="min-h-10" value="customers">
              Customers
            </TabsTrigger>
          </TabsList>
          <OperationsSummary />
          <TabsContent value="rates">
            <RatesPanel />
            <RateHistory />
          </TabsContent>
          <TabsContent value="products">
            <ProductsPanel />
          </TabsContent>
          <TabsContent value="silver">
            <EnquiriesPanel />
          </TabsContent>
          <TabsContent value="content">
            <ContentPanel />
          </TabsContent>
          <TabsContent value="customers">
            <CustomerActivity />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

type RateDraft = Partial<Record<`${Metal}_${"daily" | "buy" | "sell"}`, number | null>>;

function RatesPanel() {
  const { data: rates, isError } = useRates();
  const qc = useQueryClient();
  const [form, setForm] = useState<RateDraft | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (rates && !form) setForm(rates);
  }, [rates, form]);

  const [calcMetal, setCalcMetal] = useState<Metal>("gold_22k");
  const [calcWeight, setCalcWeight] = useState("10");

  if (!form)
    return <p className="py-8 text-sm">{isError ? "Could not load rates." : "Loading…"}</p>;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    const vals = Object.fromEntries(new FormData(event.currentTarget));
    const ratesToSave: Record<string, number> = {};
    for (const [key, value] of Object.entries(vals)) {
      ratesToSave[key] = Number(value);
    }
    const { error } = await supabase
      .from("metal_rates")
      .update({ ...ratesToSave, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Rates updated — website prices changed live");
    void qc.invalidateQueries({ queryKey: ["metal_rates"] });
    void qc.invalidateQueries({ queryKey: ["product-estimates"] });
  }

  const w = Number(calcWeight) || 0;
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <form onSubmit={save} className="min-w-0 bg-background p-4 sm:p-6 lg:col-span-2">
        <h2 className="font-serif text-2xl">Today's rates (per gram)</h2>
        <p className="text-xs text-muted-foreground">
          Last updated:{" "}
          {rates?.updated_at ? new Date(rates.updated_at).toLocaleString("en-IN") : "—"}
        </p>
        <div className="mt-5 grid gap-4">
          {METALS.map((metal) => (
            <fieldset
              key={metal.key}
              className="grid min-w-0 gap-3 border-t border-border pt-2 sm:grid-cols-3"
            >
              <legend className="pr-2 text-sm font-medium">{metal.label}</legend>
              {(
                [
                  ["daily", "Daily market rate (₹)"],
                  ["buy", "Shop buying rate (₹)"],
                  ["sell", "Shop selling rate (₹)"],
                ] as const
              ).map(([kind, label]) => {
                const key = `${metal.key}_${kind}` as const;
                return (
                  <label key={key} className="min-w-0 text-xs">
                    {label}
                    <Input
                      name={key}
                      type="number"
                      min={kind === "sell" ? 0.01 : 0}
                      step="0.01"
                      required
                      className="mt-1 min-h-11"
                      value={form[key] ?? ""}
                      onChange={(event) => {
                        const value = event.target.valueAsNumber;
                        setForm({ ...form, [key]: Number.isFinite(value) ? value : null });
                      }}
                    />
                  </label>
                );
              })}
            </fieldset>
          ))}
        </div>
        <Button type="submit" className="mt-6 min-h-11" disabled={saving}>
          {saving ? "Saving…" : "Save today's rates"}
        </Button>
        <p className="mt-2 text-xs text-muted-foreground">
          Customer estimates use the shop selling rate × weight + making charges.
        </p>
      </form>
      <section className="bg-background p-6">
        <h2 className="font-serif text-2xl">Calculator</h2>
        <div className="mt-4 space-y-3">
          <div className="space-y-1">
            <Label>Metal</Label>
            <select
              className="h-9 w-full border border-input bg-background px-2 text-sm"
              value={calcMetal}
              onChange={(e) => setCalcMetal(e.target.value as Metal)}
            >
              {METALS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Weight (grams)</Label>
            <Input
              type="number"
              min={0}
              value={calcWeight}
              onChange={(e) => setCalcWeight(e.target.value)}
            />
          </div>
          <div className="space-y-1 border-t border-border pt-3 text-sm">
            <p className="flex justify-between">
              <span>Daily market value</span>
              <b>
                {form[`${calcMetal}_daily`] == null
                  ? "—"
                  : inr(metalValue(form[`${calcMetal}_daily`] ?? 0, w))}
              </b>
            </p>
            <p className="flex justify-between">
              <span>Buying value</span>
              <b>{inr(metalValue(form[`${calcMetal}_buy`] ?? 0, w))}</b>
            </p>
            <p className="flex justify-between">
              <span>Selling value</span>
              <b>{inr(metalValue(form[`${calcMetal}_sell`] ?? 0, w))}</b>
            </p>
            <p className="flex justify-between text-muted-foreground">
              <span>Margin</span>
              <span>
                {inr(
                  metalValue((form[`${calcMetal}_sell`] ?? 0) - (form[`${calcMetal}_buy`] ?? 0), w),
                )}
              </span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
