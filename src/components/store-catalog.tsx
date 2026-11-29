import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePublicRates, type Product } from "@/lib/live-data";
import { inr, metalLabel, METALS, productPrice } from "@/lib/pricing";
import {
  pricesEnabled,
  productWhatsApp,
  useEstimates,
  useFavourites,
  type Estimate,
} from "@/lib/catalog";

const pageSize = 12;

export function ProductEstimate({
  product,
  estimate,
  details = false,
}: {
  product: Product;
  estimate?: Estimate | undefined;
  details?: boolean;
}) {
  const { data: rates } = usePublicRates();
  const legacy = product.making_charge !== undefined;
  const value = !pricesEnabled
    ? null
    : legacy
      ? rates && product.making_charge !== undefined
        ? productPrice(rates, product.metal, product.weight_g, product.making_charge)
        : null
      : (estimate?.estimate ?? null);
  const preTax = legacy || estimate?.pre_tax;
  const breakdown = estimate?.breakdown;
  const labels = {
    metal: "Metal value",
    making: "Making charge",
    additional: "Additional charges",
    tax: "Tax",
  } as const;
  const rows =
    details && breakdown && typeof breakdown === "object" && !Array.isArray(breakdown) ? (
      <dl className="mt-2">
        {Object.entries(labels).map(([key, label]) => {
          const component = breakdown[key];
          return (
            typeof component === "number" && (
              <div key={key} className="flex justify-between gap-4">
                <dt>{label}</dt>
                <dd>{inr(component)}</dd>
              </div>
            )
          );
        })}
      </dl>
    ) : null;
  return (
    <>
      <p className="mt-1 text-sm font-medium">
        {value != null ? `Est. ${inr(value)}` : "Enquire for price"}
      </p>
      {value !== null && details && (
        <p className="mt-1 text-sm text-muted-foreground">
          {preTax ? "Estimate excludes tax." : "Estimate includes tax."} Ask the showroom to confirm
          the final price.
        </p>
      )}
      {pricesEnabled &&
        rows &&
        (estimate?.visibility === "expandable" ? (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer underline">Price breakdown</summary>
            {rows}
          </details>
        ) : (
          rows
        ))}
    </>
  );
}

export function CatalogGrid({
  products,
  favouritesOnly = false,
  searchable = false,
}: {
  products: Product[];
  favouritesOnly?: boolean;
  searchable?: boolean;
}) {
  const favourites = useFavourites();
  const [query, setQuery] = useState("");
  const [metal, setMetal] = useState("");
  const [category, setCategory] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const categories = [...new Set(products.map((p) => p.section))].sort();
  const matching = products.filter(
    (product) =>
      (!favouritesOnly || favourites.ids.includes(product.id)) &&
      (!metal || product.metal === metal) &&
      (!category || product.section === category) &&
      [
        product.name,
        product.sku,
        product.section,
        product.collection,
        metalLabel(product.metal),
      ].some((value) => value?.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const currentPage = Math.min(pageIndex, Math.max(0, Math.ceil(matching.length / pageSize) - 1));
  const page = matching.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const estimates = useEstimates(page);
  return (
    <>
      {searchable && (
        <div className="mb-7 grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm">
            Search jewellery
            <input
              type="search"
              className="h-11 min-w-0 rounded-md border bg-background px-3 text-base"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPageIndex(0);
              }}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Metal &amp; purity
            <select
              className="h-11 min-w-0 rounded-md border bg-background px-3 text-base"
              value={metal}
              onChange={(e) => {
                setMetal(e.target.value);
                setPageIndex(0);
              }}
            >
              <option value="">All metals</option>
              {METALS.filter((entry) =>
                products.some((product) => product.metal === entry.key),
              ).map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Category
            <select
              className="h-11 min-w-0 rounded-md border bg-background px-3 text-base"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPageIndex(0);
              }}
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {matching.length === 0 && (
        <p className="py-6 text-sm" aria-live="polite">
          {favouritesOnly
            ? "You haven’t saved any jewellery yet."
            : query || metal || category
              ? "No pieces match these filters."
              : "Please contact the showroom about available pieces."}
        </p>
      )}
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {page.map((product) => {
          const saved = favourites.ids.includes(product.id);
          const link = productWhatsApp(product);
          return (
            <article key={product.id} className="group relative min-w-0">
              <Link to="/jewellery/$id" params={{ id: product.id }} className="block">
                <div className="overflow-hidden bg-card">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    width={1200}
                    height={1500}
                    className="aspect-[4/5] w-full object-contain transition-transform duration-700 motion-reduce:transition-none group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-3 break-words text-xs uppercase leading-relaxed md:mt-4">
                  {product.name}
                </h3>
              </Link>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-pressed={saved}
                aria-label={`Favourite ${product.name}`}
                onClick={() => favourites.toggle(product.id)}
                className="absolute right-1 top-1 size-11 rounded-full bg-background"
              >
                <Heart className={saved ? "fill-current" : ""} />
              </Button>
              <p className="text-xs text-muted-foreground">
                {product.section} · {metalLabel(product.metal)} · {product.weight_g}g
              </p>
              {product.availability === "sold_out" && <p className="mt-1 text-xs">Sold out</p>}
              <ProductEstimate product={product} estimate={estimates.data?.[product.id]} />
              {link && (
                <a
                  href={link}
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                >
                  <MessageCircle className="size-4 shrink-0" /> Ask on WhatsApp
                </a>
              )}
            </article>
          );
        })}
      </div>
      {matching.length > pageSize && (
        <div className="mt-6 flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={currentPage === 0}
            onClick={() => setPageIndex(currentPage - 1)}
          >
            Previous
          </Button>
          <span className="text-sm">Page {currentPage + 1}</span>
          <Button
            type="button"
            variant="outline"
            disabled={(currentPage + 1) * pageSize >= matching.length}
            onClick={() => setPageIndex(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
