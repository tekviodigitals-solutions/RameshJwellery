import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { useProducts, useStorefrontContent, type Product } from "@/lib/live-data";
import {
  areas,
  enquiryLabels,
  enquiryStatuses,
  type Area,
  type EnquiryKind,
} from "@/lib/storefront";
import { catalogHeaders, csvCell, readCatalogCsv } from "@/lib/catalog-csv";
import { inr, METALS } from "@/lib/pricing";

const selectClass = "min-h-10 min-w-0 rounded-md border bg-background px-2 text-base";
const uploadTypes = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

function positiveInput(label: string) {
  return z
    .string()
    .trim()
    .min(1, `Enter ${label}`)
    .pipe(z.coerce.number<string>().finite().min(0).max(10_000_000));
}

type Inventory = Database["public"]["Functions"]["product_inventory"]["Returns"][number];
const optionalPrice = z.union([z.literal(""), positiveInput("a price")]);

const productInput = z.object({
  name: z.string().trim().min(1, "Enter a product name").max(120),
  section: z.string().trim().min(1, "Enter a category").max(60),
  collection: z.string().trim().max(80),
  sku: z.string().trim().max(64),
  description: z.string().trim().max(2000),
  metal: z.enum(["gold_24k", "gold_22k", "gold_18k", "silver"]),
  weight_g: positiveInput("weight"),
  making_charge: positiveInput("making charges"),
  additional_charge: positiveInput("additional charges"),
  tax_percent: z.union([z.literal(""), z.coerce.number<string>().min(0).max(100)]),
  final_price_override: optionalPrice,
  price_visibility: z.enum(["full", "expandable", "estimate", "enquire"]),
  stock: z.union([z.literal(""), z.string().regex(/^\d{1,8}$/)]),
  availability: z.enum(["enquire", "available", "sold_out"]),
  publication_status: z.enum(["draft", "published", "archived"]),
  video_url: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(2048)]),
});

async function verifiedImage(file: File) {
  if (!Object.hasOwn(uploadTypes, file.type) || file.size > 8 * 1024 * 1024) return false;
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg")
    return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  if (file.type === "image/png")
    return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte);
  const text = new TextDecoder().decode(header);
  return text.startsWith("RIFF") && text.endsWith("WEBP");
}

export function ProductsPanel() {
  const { data: products = [], isPending, isError } = useProducts(true);
  const stock = useQuery({
    queryKey: ["products", "inventory"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("product_inventory");
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((item) => [item.product_id, item]));
    },
  });
  const [selection, setSelection] = useState<{ product: Product; duplicate: boolean } | null>(null);
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <ProductEditor
        key={selection ? `${selection.product.id}-${selection.duplicate}` : "new"}
        product={selection?.product}
        duplicate={Boolean(selection?.duplicate)}
        inventory={selection ? stock.data?.[selection.product.id] : undefined}
        inventoryReady={stock.isSuccess}
        close={() => setSelection(null)}
      />
      <section className="min-w-0 bg-background p-4 sm:p-6 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">Products ({products.length})</h2>
          <Button variant="outline" onClick={() => setSelection(null)}>
            Add a product
          </Button>
        </div>
        {isPending && <p className="mt-4 text-sm">Loading products…</p>}
        {isError && (
          <p role="alert" className="mt-4 text-sm">
            Could not load products.
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="min-w-0 border">
              <img
                src={product.image_url}
                alt={product.name}
                loading="lazy"
                className="aspect-square w-full bg-card object-contain"
                width={400}
                height={400}
              />
              <div className="space-y-2 p-2 text-sm">
                <p className="break-words font-medium">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {product.publication_status || "Published"} · {product.availability || "Enquire"}
                </p>
                <div className="flex flex-wrap gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelection({ product, duplicate: false })}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelection({ product, duplicate: true })}
                  >
                    Duplicate
                  </Button>
                  {(!product.publication_status || product.publication_status === "published") && (
                    <Button size="sm" variant="link" asChild>
                      <Link to="/jewellery/$id" params={{ id: product.id }}>
                        View
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        {stock.isSuccess && <BulkProducts products={products} inventory={stock.data} />}
        <ProductAudit />
      </section>
    </div>
  );
}

function ProductAudit() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["products", "audit"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("store_product_audit")
        .select("id,product_id,changed_at,changed_by,action,changed_fields")
        .order("changed_at", { ascending: false })
        .limit(15);
      if (error) throw error;
      return data ?? [];
    },
  });
  return (
    <details className="mt-6 border-t pt-4">
      <summary className="cursor-pointer">Recent product changes</summary>
      {isPending && <p className="mt-2 text-sm">Loading activity…</p>}
      {isError && <p className="mt-2 text-sm">Product audit history is unavailable.</p>}
      {data?.length === 0 && <p className="mt-2 text-sm">No changes recorded yet.</p>}
      <ul className="mt-2 divide-y">
        {data?.map((item) => (
          <li key={item.id} className="break-words py-2 text-sm">
            <p className="font-medium">
              {item.action} ·{" "}
              {new Date(item.changed_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
            </p>
            <p>Product ID {item.product_id}</p>
            <p>Administrator ID {item.changed_by ?? "Unavailable"}</p>
            {item.changed_fields.length > 0 && (
              <p>Changed fields: {item.changed_fields.join(", ")}</p>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

function ProductEditor({
  product,
  duplicate,
  inventory,
  inventoryReady,
  close,
}: {
  product: Product | undefined;
  duplicate: boolean;
  inventory: Inventory | undefined;
  inventoryReady: boolean;
  close: () => void;
}) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const editing = product && !duplicate;
  const [photo, setPhoto] = useState(product?.image_url);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const parsed = productInput.safeParse(Object.fromEntries(values));
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check product details");
      return;
    }
    const file = values.get("image");
    let path: string | undefined;
    let writeIssued = false;
    let imageUrl = photo;
    setBusy(true);
    try {
      if (file instanceof File && file.size) {
        if (!(await verifiedImage(file)))
          throw new Error("Choose a JPG, PNG or WebP file of 8 MB or less.");
        path = `${crypto.randomUUID()}.${uploadTypes[file.type as keyof typeof uploadTypes]}`;
        const { error } = await supabase.storage
          .from("product-images")
          .upload(path, file, { contentType: file.type });
        if (error) throw Error("Photo upload failed.");
        const signed = await supabase.storage
          .from("product-images")
          .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
        if (signed.error || !signed.data) throw Error("Could not prepare the product photo.");
        imageUrl = signed.data.signedUrl;
      }
      if (!imageUrl) throw Error("Choose a product photo.");
      const { stock: quantity, tax_percent, final_price_override, ...data } = parsed.data;
      const payload = {
        ...data,
        sku: data.sku || null,
        video_url: data.video_url || null,
        image_url: imageUrl,
        tax_percent: tax_percent === "" ? null : tax_percent,
        final_price_override: final_price_override === "" ? null : final_price_override,
        stock_quantity: quantity ? Number(quantity) : null,
        featured: values.has("featured"),
        new_arrival: values.has("new_arrival"),
      };
      writeIssued = true;
      const result = editing
        ? await supabase.from("products").update(payload).eq("id", product.id).select("id").single()
        : await supabase.from("products").insert(payload).select("id").single();
      if (result.error) {
        // A confirmed database constraint failure leaves the uploaded file unreferenced.
        if (result.error.code.startsWith("23")) writeIssued = false;
        throw Error(
          result.error.code === "23505"
            ? "This product reference is already in use."
            : "Unable to save the product.",
        );
      }
      await qc.invalidateQueries({ queryKey: ["products"] });
      await qc.invalidateQueries({ queryKey: ["product-estimates"] });
      await qc.invalidateQueries({ queryKey: ["operations_summary"] });
      if (editing) setPhoto(imageUrl);
      else form.reset();
      close();
      toast.success("Product saved");
    } catch (error) {
      if (path && !writeIssued) await supabase.storage.from("product-images").remove([path]);
      toast.error(error instanceof Error ? error.message : "Unable to save the product.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="min-w-0 space-y-3 bg-background p-4 sm:p-6">
      <h2 className="font-serif text-2xl">
        {editing ? "Edit product" : duplicate ? "Duplicate as draft" : "Add product"}
      </h2>
      {photo && (
        <img
          src={photo}
          alt={product?.name || "Product photo"}
          className="aspect-square max-h-32 w-full bg-card object-contain"
        />
      )}
      <label className="grid gap-1 text-sm">
        Product photo
        <Input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={!photo}
        />
      </label>
      <label className="grid gap-1 text-sm">
        Name
        <Input
          name="name"
          defaultValue={
            product ? (duplicate ? `${product.name} copy`.slice(0, 120) : product.name) : ""
          }
          maxLength={120}
          required
        />
      </label>
      <label className="grid gap-1 text-sm">
        Reference / SKU
        <Input name="sku" defaultValue={duplicate ? "" : (product?.sku ?? "")} maxLength={64} />
      </label>
      <label className="grid gap-1 text-sm">
        Category
        <Input
          name="section"
          defaultValue={product?.section ?? "Featured"}
          maxLength={60}
          required
        />
      </label>
      <label className="grid gap-1 text-sm">
        Collection
        <Input name="collection" defaultValue={product?.collection ?? ""} maxLength={80} />
      </label>
      <label className="grid gap-1 text-sm">
        Description
        <textarea
          name="description"
          defaultValue={product?.description ?? ""}
          maxLength={2000}
          className="min-h-20 rounded-md border px-2 py-1 text-base"
        />
      </label>
      <label className="grid gap-1 text-sm">
        Metal
        <select className={selectClass} name="metal" defaultValue={product?.metal || "gold_22k"}>
          {METALS.map((metal) => (
            <option key={metal.key} value={metal.key}>
              {metal.label}
            </option>
          ))}
        </select>
      </label>
      {product && !inventoryReady && (
        <p className="text-sm">Waiting for private pricing and stock details.</p>
      )}
      <fieldset
        key={`pricing-${inventoryReady}`}
        className="grid min-w-0 grid-cols-2 gap-2 border-t pt-2"
      >
        <legend className="text-sm">Pricing</legend>
        <label className="grid min-w-0 gap-1 text-sm">
          Net weight (g)
          <Input
            name="weight_g"
            type="number"
            min="0"
            step="0.001"
            defaultValue={product?.weight_g}
            required
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
          Making charge ₹
          <Input
            name="making_charge"
            type="number"
            min="0"
            step="0.01"
            defaultValue={inventory?.making ?? product?.making_charge ?? 0}
            required
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
          Additional charge ₹
          <Input
            name="additional_charge"
            type="number"
            min="0"
            step="0.01"
            defaultValue={inventory?.additional ?? 0}
            required
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
          Approved tax %
          <Input
            name="tax_percent"
            type="number"
            min="0"
            max="100"
            step="0.01"
            defaultValue={inventory?.tax ?? ""}
          />
        </label>
        <label className="col-span-2 grid min-w-0 gap-1 text-sm">
          Tax-inclusive final price override ₹
          <Input
            name="final_price_override"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={duplicate ? "" : (inventory?.override_price ?? "")}
          />
        </label>
        <label className="col-span-2 grid min-w-0 gap-1 text-sm">
          Price visibility
          <select
            name="price_visibility"
            className={selectClass}
            defaultValue={inventory?.visibility ?? "estimate"}
          >
            <option value="estimate">Estimate only</option>
            <option value="expandable">Expandable breakdown</option>
            <option value="full">Full breakdown</option>
            <option value="enquire">Enquire for price</option>
          </select>
        </label>
        <p className="col-span-2 text-xs text-muted-foreground">
          Leave tax blank to show a pre-tax estimate. Enter only an approved rate for this product.
        </p>
      </fieldset>
      <label className="grid gap-1 text-sm">
        Video URL
        <Input name="video_url" type="url" defaultValue={product?.video_url ?? ""} />
      </label>
      <label className="grid gap-1 text-sm">
        Availability
        <select
          name="availability"
          className={selectClass}
          defaultValue={duplicate ? "enquire" : (product?.availability ?? "enquire")}
        >
          <option value="enquire">Enquire</option>
          <option value="available">Available</option>
          <option value="sold_out">Sold out</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Stock quantity (optional)
        <Input
          name="stock"
          type="number"
          min="0"
          max="99999999"
          defaultValue={duplicate ? "" : (inventory?.stock ?? "")}
          key={`stock-${inventoryReady}`}
        />
      </label>
      <label className="grid gap-1 text-sm">
        Publication
        <select
          name="publication_status"
          className={selectClass}
          defaultValue={duplicate ? "draft" : (product?.publication_status ?? "draft")}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      <label className="flex gap-2 text-sm">
        <input name="featured" type="checkbox" defaultChecked={product?.featured ?? true} />{" "}
        Featured
      </label>
      <label className="flex gap-2 text-sm">
        <input name="new_arrival" type="checkbox" defaultChecked={product?.new_arrival ?? false} />{" "}
        New arrival
      </label>
      <Button type="submit" disabled={busy || Boolean(product && !inventoryReady)}>
        {busy ? "Saving…" : "Save product"}
      </Button>
    </form>
  );
}

const csvProductInput = productInput
  .pick({
    sku: true,
    name: true,
    section: true,
    metal: true,
    weight_g: true,
    making_charge: true,
  })
  .extend({
    sku: z.string().trim().min(1).max(64),
    image_url: z
      .union([
        z.url({ protocol: /^https$/ }),
        z.string().regex(/^\/__l5e\/assets-v1\/[a-z0-9/-]+\.[a-z0-9]+$/i),
      ])
      .pipe(z.string().max(2048)),
  });
type CsvProduct = z.infer<typeof csvProductInput>;

function BulkProducts({
  products,
  inventory,
}: {
  products: Product[];
  inventory: Record<string, Inventory>;
}) {
  const qc = useQueryClient();
  const [rows, setRows] = useState<CsvProduct[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function preview(file: File | undefined) {
    setRows([]);
    setErrors([]);
    if (!file) return;
    try {
      if (file.size > 150_000) throw Error("Choose a CSV file of 150 KB or less.");
      const records = readCatalogCsv(await file.text());
      const used = new Set(
        products.flatMap((product) => (product.sku ? [product.sku.toLowerCase()] : [])),
      );
      const valid: CsvProduct[] = [];
      const issues: string[] = [];
      records.forEach((fields, index) => {
        const result = csvProductInput.safeParse(
          Object.fromEntries(catalogHeaders.map((header, column) => [header, fields[column]])),
        );
        if (!result.success || fields.length !== catalogHeaders.length) {
          issues.push(`Row ${index + 2}: Check the column count and product fields.`);
          return;
        }
        const sku = result.data.sku.toLowerCase();
        if (used.has(sku))
          issues.push(
            `Row ${index + 2}: Product reference already exists or repeats in this file.`,
          );
        else valid.push(result.data);
        used.add(sku);
      });
      setRows(valid);
      setErrors(issues);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Could not read the CSV."]);
    }
  }

  async function save() {
    if (!rows.length || errors.length) return;
    setBusy(true);
    try {
      const { error } = await supabase
        .from("products")
        .insert(rows.map((row) => ({ ...row, publication_status: "draft" })));
      if (error) throw error;
      toast.success(`Imported ${rows.length} draft products`);
      setRows([]);
      await qc.invalidateQueries({ queryKey: ["products"] });
    } catch {
      toast.error("Import failed. Check for duplicate references and try again.");
    } finally {
      setBusy(false);
    }
  }

  function exportProducts() {
    const data = products.map((product) =>
      [
        product.sku,
        product.name,
        product.section,
        product.metal,
        product.weight_g,
        inventory[product.id]?.making ?? product.making_charge,
        product.image_url,
      ]
        .map(csvCell)
        .join(","),
    );
    const url = URL.createObjectURL(
      new Blob([[catalogHeaders.join(","), ...data].join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "ramesh-jewellery-products.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mt-6 space-y-3 border-t pt-4">
      <h3 className="font-serif text-xl">Product CSV import and export</h3>
      <p className="text-sm text-muted-foreground">
        Import up to 150 new SKU rows as drafts. Use the export as a column template.
      </p>
      <Button variant="outline" onClick={exportProducts}>
        Export product CSV
      </Button>
      <label className="grid max-w-sm gap-1 text-sm">
        Preview CSV
        <Input
          type="file"
          accept=".csv,text/csv"
          disabled={busy}
          onChange={(e) => void preview(e.currentTarget.files?.[0])}
        />
      </label>
      {errors.length > 0 && (
        <ul role="alert" className="list-inside list-disc text-sm">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      {rows.length > 0 && (
        <div aria-live="polite" className="text-sm">
          <p>{rows.length} valid rows.</p>
          <ul className="my-2 list-inside list-disc">
            {rows.slice(0, 5).map((row) => (
              <li key={row.sku}>
                {row.sku} · {row.name}
              </li>
            ))}
          </ul>
          <Button disabled={busy || errors.length > 0} onClick={() => void save()}>
            Import as drafts
          </Button>
        </div>
      )}
    </div>
  );
}

export function EnquiriesPanel() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<EnquiryKind | "all">("all");
  const [page, setPage] = useState(0);
  const pageSize = 20;
  const enquiries = useQuery({
    queryKey: ["silver_inquiries", filter, page],
    queryFn: async () => {
      const query = supabase
        .from("silver_inquiries")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id")
        .range(page * pageSize, (page + 1) * pageSize - 1);
      const { data, count, error } = await (filter === "all"
        ? query
        : query.eq("request_type", filter));
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
  });

  async function update(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const status = z.enum(enquiryStatuses).safeParse(values.get("status"));
    if (!status.success) return;
    const notes = String(values.get("notes") ?? "").trim();
    const button = form.querySelector("button[type=submit]");
    if (button instanceof HTMLButtonElement) button.disabled = true;
    try {
      const { error } = await supabase
        .from("silver_inquiries")
        .update({ status: status.data, internal_notes: notes || null })
        .eq("id", id);
      if (error) throw error;
      toast.success("Enquiry updated");
      await qc.invalidateQueries({ queryKey: ["silver_inquiries"] });
      await qc.invalidateQueries({ queryKey: ["operations_summary"] });
    } catch {
      toast.error("Could not update the enquiry.");
    } finally {
      if (button instanceof HTMLButtonElement) button.disabled = false;
    }
  }

  return (
    <section className="mt-6 min-w-0 bg-background p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl">
          Customer enquiries {enquiries.data && `(${enquiries.data.count})`}
        </h2>
        <label className="grid gap-1 text-sm">
          Request type
          <select
            className={selectClass}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value as typeof filter);
              setPage(0);
            }}
          >
            <option value="all">All enquiries</option>
            {Object.entries(enquiryLabels).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {enquiries.isPending && <p className="mt-4 text-sm">Loading enquiries…</p>}
      {enquiries.isError && (
        <p role="alert" className="mt-4 text-sm">
          Could not load enquiries.
        </p>
      )}
      {enquiries.data?.rows.length === 0 && (
        <p className="mt-4 text-sm">No enquiries on this page.</p>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {enquiries.data?.rows.map((item) => (
          <article key={item.id} className="min-w-0 space-y-2 border p-3 text-sm">
            <p className="font-medium">
              {enquiryLabels[item.request_type as EnquiryKind] ?? enquiryLabels.silver}
            </p>
            <p className="break-words">
              {item.name} ·{" "}
              <a href={`tel:${item.phone.replace(/[^+\d]/g, "")}`} className="underline">
                {item.phone}
              </a>
            </p>
            {item.email && <p className="break-all">{item.email}</p>}
            {item.preferred_date && (
              <p>
                Requested {item.preferred_date} at {item.preferred_time?.slice(0, 5)} IST
              </p>
            )}
            {item.product_id && (
              <Link to="/jewellery/$id" params={{ id: item.product_id }} className="underline">
                Product details
              </Link>
            )}
            {item.message && <p className="whitespace-pre-wrap break-words">{item.message}</p>}
            <form onSubmit={(e) => void update(e, item.id)} className="space-y-2 border-t pt-2">
              <label className="grid gap-1">
                Status
                <select name="status" className={selectClass} defaultValue={item.status ?? "new"}>
                  {enquiryStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1">
                Internal notes
                <textarea
                  name="notes"
                  className="min-h-16 rounded-md border p-1 text-base"
                  maxLength={2000}
                  defaultValue={item.internal_notes ?? ""}
                />
              </label>
              <Button type="submit" variant="outline">
                Save update
              </Button>
            </form>
          </article>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        {page > 0 && (
          <Button variant="outline" onClick={() => setPage(page - 1)}>
            Previous
          </Button>
        )}
        {(enquiries.data?.count ?? 0) > (page + 1) * pageSize && (
          <Button variant="outline" onClick={() => setPage(page + 1)}>
            Next
          </Button>
        )}
      </div>
    </section>
  );
}

const settingsKeys = [
  "hero",
  ...Object.keys(areas).filter((key) => key !== "favourites"),
  "instagram-1",
  "instagram-2",
  "instagram-3",
];

export function ContentPanel() {
  const { data: content } = useStorefrontContent();
  const qc = useQueryClient();
  const [key, setKey] = useState("hero");
  const [busy, setBusy] = useState(false);
  const current = content?.[key];
  const instagram = key.startsWith("instagram-");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = String(values.get("title") ?? "").trim();
    const body = String(values.get("body") ?? "").trim();
    const mediaUrl = String(values.get("media") ?? "").trim();
    if (
      !title ||
      (instagram && !/^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+\/?$/.test(body))
    ) {
      toast.error("Enter a title and a valid Instagram post URL when applicable.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.from("storefront_content").upsert({
        content_key: key,
        title,
        body,
        media_url: mediaUrl || null,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["storefront_content"] });
      toast.success("Content saved");
    } catch {
      toast.error("Could not update website content.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 max-w-3xl bg-background p-4 sm:p-6">
      <h2 className="font-serif text-2xl">Website content</h2>
      <label className="mt-4 grid gap-1 text-sm">
        Page or section
        <select className={selectClass} value={key} onChange={(e) => setKey(e.target.value)}>
          {settingsKeys.map((item) => (
            <option key={item} value={item}>
              {areas[item as Area]?.title || item}
            </option>
          ))}
        </select>
      </label>
      <form key={`${key}-${current?.title ?? "new"}`} onSubmit={save} className="mt-4 space-y-3">
        <label className="grid gap-1 text-sm">
          Title
          <Input
            name="title"
            required
            maxLength={150}
            defaultValue={current?.title ?? areas[key as Area]?.title ?? ""}
          />
        </label>
        <label className="grid gap-1 text-sm">
          {instagram ? "Instagram post or reel URL" : "Page copy"}
          <textarea
            name="body"
            maxLength={2000}
            required={instagram}
            className="min-h-24 rounded-md border p-2 text-base"
            defaultValue={current?.body ?? areas[key as Area]?.description ?? ""}
          />
        </label>
        {(instagram || key === "hero" || key === "showroom") && (
          <label className="grid gap-1 text-sm">
            {instagram ? "Approved thumbnail URL" : "Video URL"}
            <Input
              name="media"
              type="url"
              defaultValue={current?.media_url ?? ""}
              maxLength={2048}
            />
          </label>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save content"}
        </Button>
      </form>
    </section>
  );
}

export function RateHistory() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["metal_rates", "history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("store_rate_history")
        .select("id,changed_at,changed_by,rates")
        .order("changed_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });
  return (
    <section className="mt-6 bg-background p-4 sm:p-6">
      <h2 className="font-serif text-2xl">Recent rate publications</h2>
      {isPending && <p className="mt-2 text-sm">Loading rate history…</p>}
      {isError && <p className="mt-2 text-sm">Rate history is unavailable.</p>}
      {data?.length === 0 && <p className="mt-2 text-sm">No publications recorded yet.</p>}
      <ul className="mt-2 divide-y">
        {data?.map((entry) => (
          <li key={entry.id} className="py-2 text-sm">
            <time dateTime={entry.changed_at}>
              {new Date(entry.changed_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
            </time>
            <p className="break-all text-xs text-muted-foreground">
              Administrator ID {entry.changed_by ?? "Unavailable"}
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {METALS.map((metal) => {
                const value =
                  entry.rates && typeof entry.rates === "object" && !Array.isArray(entry.rates)
                    ? entry.rates[`${metal.key}_sell`]
                    : null;
                return (
                  <li key={metal.key}>
                    {metal.label} {typeof value === "number" ? inr(value) : "—"}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OperationsSummary() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["operations_summary"],
    queryFn: async () => {
      const requests = await Promise.all([
        supabase
          .from("silver_inquiries")
          .select("id", { count: "exact", head: true })
          .eq("status", "new"),
        supabase
          .from("silver_inquiries")
          .select("id", { count: "exact", head: true })
          .eq("request_type", "appointment")
          .eq("status", "new"),
        supabase
          .from("silver_inquiries")
          .select("id", { count: "exact", head: true })
          .in("request_type", ["callback", "silver"])
          .in("status", ["new", "contacted"]),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("publication_status", "published")
          .eq("availability", "available"),
      ]);
      if (requests.some((request) => request.error)) throw Error("Could not load shop activity.");
      return requests.map((request) => request.count ?? 0);
    },
  });
  const labels = [
    "New enquiries",
    "Pending appointments",
    "Open callbacks",
    "Available published pieces",
  ];
  if (isPending || isError || !data)
    return (
      <p className="mt-5 text-sm">
        {isError ? "Could not load shop activity." : "Loading shop activity…"}
      </p>
    );
  return (
    <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
      {labels.map((label, index) => (
        <div key={label} className="bg-background p-3">
          <dt className="text-sm">{label}</dt>
          <dd className="mt-1 text-2xl">{data[index]}</dd>
        </div>
      ))}
    </dl>
  );
}
