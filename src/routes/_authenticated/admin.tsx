import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRates, useProducts, useLiveUpdates } from "@/lib/live-data";
import { METALS, metalLabel, productPrice, metalValue, inr, type Metal, type MetalRates } from "@/lib/pricing";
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
      { property: "og:description", content: "Manage rates, products and silver craftsmanship requests." },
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
            <p className="eyebrow text-[0.6rem] opacity-80">Admin Panel · Varun</p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="eyebrow text-[0.65rem] hover:text-accent">View website</Link>
            <Button variant="outline" size="sm" onClick={signOut} className="text-foreground"><LogOut className="h-4 w-4" />Sign out</Button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Tabs defaultValue="rates">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-auto">
            <TabsTrigger className="min-h-10" value="rates">Today's Rates</TabsTrigger>
            <TabsTrigger className="min-h-10" value="products">Products & Photos</TabsTrigger>
            <TabsTrigger className="min-h-10" value="silver">Silver Craftsmanship</TabsTrigger>
            <TabsTrigger className="min-h-10" value="customers">Customers</TabsTrigger>
          </TabsList>
          <TabsContent value="rates"><RatesPanel /></TabsContent>
          <TabsContent value="products"><ProductsPanel /></TabsContent>
          <TabsContent value="silver"><SilverPanel /></TabsContent>
          <TabsContent value="customers"><CustomerActivity /></TabsContent>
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
  useEffect(() => { if (rates && !form) setForm(rates); }, [rates, form]);

  const [calcMetal, setCalcMetal] = useState<Metal>("gold_22k");
  const [calcWeight, setCalcWeight] = useState("10");

  if (!form) return <p className="py-8 text-sm">{isError ? "Could not load rates." : "Loading…"}</p>;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    const vals = Object.fromEntries(new FormData(event.currentTarget));
    const ratesToSave: Record<string, number> = {};
    for (const [key, value] of Object.entries(vals)) {
      ratesToSave[key] = Number(value);
    }
    const { error } = await supabase.from("metal_rates").update({ ...ratesToSave, updated_at: new Date().toISOString() }).eq("id", 1);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Rates updated — website prices changed live");
    qc.invalidateQueries({ queryKey: ["metal_rates"] });
  }

  const w = Number(calcWeight) || 0;
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <form onSubmit={save} className="min-w-0 bg-background p-4 sm:p-6 lg:col-span-2">
        <h2 className="font-serif text-2xl">Today's rates (per gram)</h2>
        <p className="text-xs text-muted-foreground">Last updated: {rates?.updated_at ? new Date(rates.updated_at).toLocaleString("en-IN") : "—"}</p>
        <div className="mt-5 grid gap-4">
          {METALS.map((metal) => (
            <fieldset key={metal.key} className="grid min-w-0 gap-3 border-t border-border pt-2 sm:grid-cols-3">
              <legend className="pr-2 text-sm font-medium">{metal.label}</legend>
              {([
                ["daily", "Daily market rate (₹)"],
                ["buy", "Shop buying rate (₹)"],
                ["sell", "Shop selling rate (₹)"],
              ] as const).map(([kind, label]) => {
                const key = `${metal.key}_${kind}` as const;
                return (
                  <label key={key} className="min-w-0 text-xs">
                    {label}
                    <Input
                      name={key}
                      type="number"
                      min={0}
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
        <Button type="submit" className="mt-6 min-h-11" disabled={saving}>{saving ? "Saving…" : "Save today's rates"}</Button>
        <p className="mt-2 text-xs text-muted-foreground">Customer estimates use the shop selling rate × weight + making charges.</p>
      </form>
      <section className="bg-background p-6">
        <h2 className="font-serif text-2xl">Calculator</h2>
        <div className="mt-4 space-y-3">
          <div className="space-y-1"><Label>Metal</Label>
            <select className="h-9 w-full border border-input bg-background px-2 text-sm" value={calcMetal} onChange={(e) => setCalcMetal(e.target.value as Metal)}>
              {METALS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </div>
          <div className="space-y-1"><Label>Weight (grams)</Label><Input type="number" min={0} value={calcWeight} onChange={(e) => setCalcWeight(e.target.value)} /></div>
          <div className="space-y-1 border-t border-border pt-3 text-sm">
            <p className="flex justify-between"><span>Daily market value</span><b>{form[`${calcMetal}_daily`] == null ? "—" : inr(metalValue(form[`${calcMetal}_daily`] ?? 0, w))}</b></p>
            <p className="flex justify-between"><span>Buying value</span><b>{inr(metalValue(form[`${calcMetal}_buy`] ?? 0, w))}</b></p>
            <p className="flex justify-between"><span>Selling value</span><b>{inr(metalValue(form[`${calcMetal}_sell`] ?? 0, w))}</b></p>
            <p className="flex justify-between text-muted-foreground"><span>Margin</span><span>{inr(metalValue((form[`${calcMetal}_sell`] ?? 0) - (form[`${calcMetal}_buy`] ?? 0), w))}</span></p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductsPanel() {
  const { data: products = [] } = useProducts();
  const { data: rates } = useRates();
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [section, setSection] = useState("Featured");
  const [metal, setMetal] = useState<Metal>("gold_22k");
  const [weight, setWeight] = useState("");
  const [making, setMaking] = useState("0");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<(typeof products)[number] | null>(null);
  const [formKey, setFormKey] = useState(0);
  function resetEditor(product: (typeof products)[number] | null) {
    setEditing(product); setFile(null); setName(product?.name ?? "");
    setSection(product?.section ?? "Featured"); setMetal(product?.metal ?? "gold_22k");
    setWeight(product ? String(product.weight_g) : ""); setMaking(String(product?.making_charge ?? 0));
    setFormKey(k => k + 1);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if ((!file && !editing) || !name.trim() || !section.trim()) { toast.error("Add a photo, name and section"); return; }
    setBusy(true);
    try {
      let imageUrl = editing?.image_url;
      if (file) {
        const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
        const up = await supabase.storage.from("product-images").upload(path, file);
        if (up.error) throw up.error;
        const signed = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
        if (signed.error || !signed.data) throw Error("Upload failed");
        imageUrl = signed.data.signedUrl;
      }
      if (!imageUrl) throw Error("Choose a photo");
      const payload = { name: name.trim().slice(0, 120), section: section.trim().slice(0, 60), image_url: imageUrl,
        metal, weight_g: Number(weight) || 0, making_charge: Number(making) || 0 };
      const result = editing
        ? await supabase.from("products").update(payload).eq("id", editing.id).select("id").single()
        : await supabase.from("products").insert({ ...payload, sort_order: products.length + 1 }).select("id").single();
      if (result.error) throw result.error;
      toast.success(editing ? "Product updated" : "Product added to website");
      resetEditor(null);
      await qc.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      toast.error(error && typeof error === "object" && "message" in error ? String(error.message) : "Could not save product");
    } finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["products"] });
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <form key={formKey} onSubmit={add} className="space-y-3 bg-background p-6">
        <h2 className="font-serif text-2xl">{editing ? "Edit product" : "Upload photo"}</h2>
        {editing && <img src={editing.image_url} alt={editing.name} className="max-h-32 w-full object-contain" />}
        <div className="space-y-1"><Label>Photo</Label><Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
        <div className="space-y-1"><Label>Product name</Label><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} /></div>
        <div className="space-y-1"><Label>Section</Label><Input value={section} onChange={(e) => setSection(e.target.value)} maxLength={60} list="sections" />
          <datalist id="sections">{[...new Set(products.map((p) => p.section))].map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <div className="space-y-1"><Label>Metal</Label>
          <select className="h-9 w-full border border-input bg-background px-2 text-sm" value={metal} onChange={(e) => setMetal(e.target.value as Metal)}>
            {METALS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Weight (g)</Label><Input type="number" step="0.01" min={0} value={weight} onChange={(e) => setWeight(e.target.value)} /></div>
          <div className="space-y-1"><Label>Making ₹</Label><Input type="number" min={0} value={making} onChange={(e) => setMaking(e.target.value)} /></div>
        </div>
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add to website"}</Button>
        {editing && <Button type="button" variant="outline" disabled={busy} onClick={() => resetEditor(null)}>Cancel</Button>}
      </form>
      <section className="bg-background p-6 lg:col-span-2">
        <h2 className="font-serif text-2xl">Products ({products.length})</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="border border-border">
              <img src={p.image_url} alt={p.name} className="aspect-square w-full bg-card object-contain" />
              <div className="space-y-0.5 p-2 text-xs">
                <p className="font-medium">{p.name}</p>
                <p className="text-muted-foreground">{p.section} · {metalLabel(p.metal)} · {p.weight_g}g</p>
                <div className="flex items-center justify-between">
                  <b>{rates ? inr(productPrice(rates, p.metal, p.weight_g, p.making_charge)) : "—"}</b>
                  <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => resetEditor(p)}>Edit</Button>
                  <button disabled={busy} onClick={() => remove(p.id)} aria-label={`Delete ${p.name}`} className="text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function SilverPanel() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["silver_inquiries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("silver_inquiries").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  async function remove(id: string) {
    if (!confirm("Delete this request?")) return;
    await supabase.from("silver_inquiries").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["silver_inquiries"] });
  }
  return (
    <section className="mt-6 overflow-x-auto bg-background p-6">
      <h2 className="font-serif text-2xl">Silver Craftsmanship requests ({data.length})</h2>
      <table className="mt-4 w-full text-left text-sm">
        <thead className="text-xs uppercase text-muted-foreground"><tr><th className="p-2">Received</th><th className="p-2">Preferred callback (IST)</th><th className="p-2">Name</th><th className="p-2">Phone</th><th className="p-2">Email</th><th className="p-2">City</th><th className="p-2">Requirement</th><th /></tr></thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.id} className="border-t border-border align-top">
              <td className="p-2 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString("en-IN")}</td>
              <td className="p-2 whitespace-nowrap">{r.preferred_date && r.preferred_time ? `${r.preferred_date.split("-").reverse().join("/")} · ${r.preferred_time.slice(0, 5)}` : "—"}</td>
              <td className="p-2">{r.name}</td>
              <td className="p-2"><a href={`tel:${r.phone}`} className="underline">{r.phone}</a></td>
              <td className="p-2">{r.email}</td>
              <td className="p-2">{r.city}</td>
              <td className="p-2 max-w-xs">{r.message}</td>
              <td className="p-2"><button onClick={() => remove(r.id)} aria-label="Delete request" className="text-destructive"><Trash2 className="h-4 w-4" /></button></td>
            </tr>
          ))}
          {data.length === 0 && <tr><td colSpan={8} className="p-4 text-center text-muted-foreground">No requests yet.</td></tr>}
        </tbody>
      </table>
    </section>
  );
}
