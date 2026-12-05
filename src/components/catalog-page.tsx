import { Link } from "@tanstack/react-router";
import { StorefrontHeader } from "./storefront-header";
import { ProductGrid } from "./product-grid";
import { Button } from "@/components/ui/button";
import { catalogCategories, productCategory } from "@/lib/catalog";
import { useLiveUpdates, useProducts, useRates } from "@/lib/live-data";

export function CatalogPage({ category }: { category?: string }) {
  useLiveUpdates();
  const query = useProducts();
  const { data: rates } = useRates();
  const products = query.data ?? [];
  const categories = catalogCategories(products);
  const label = categories.find(({ slug }) => slug === category)?.label;
  const filtered = category
    ? products.filter((product) => productCategory(product).slug === category)
    : products;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <StorefrontHeader products={products} />
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap gap-2 text-sm">
          <Link to="/" className="hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          {category ? (
            <Link to="/shop" className="hover:underline">
              Shop
            </Link>
          ) : (
            <span aria-current="page">Shop</span>
          )}
          {label && (
            <>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{label}</span>
            </>
          )}
        </nav>
        <h1 className="font-serif text-4xl uppercase md:text-5xl">
          {label ?? (category && query.isSuccess ? "Collection not found" : "Shop")}
        </h1>
        <nav aria-label="Jewellery collections" className="my-6 flex flex-wrap gap-2">
          <Button asChild variant={category ? "outline" : "default"} className="min-h-11">
            <Link to="/shop">All jewellery</Link>
          </Button>
          {categories.map(({ slug, label }) => (
            <Button
              asChild
              key={slug}
              variant={category === slug ? "default" : "outline"}
              className="h-auto min-h-11 max-w-full whitespace-normal"
            >
              <Link to="/shop/$category" params={{ category: slug }}>
                {label}
              </Link>
            </Button>
          ))}
        </nav>
        {query.isPending ? (
          <p role="status">Loading jewellery…</p>
        ) : query.isError ? (
          <div role="alert">
            <p>We couldn’t load the jewellery. Please try again.</p>
            <Button variant="outline" className="mt-3" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </div>
        ) : filtered.length > 0 ? (
          <ProductGrid products={filtered} rates={rates} />
        ) : (
          <p>
            {category && !label
              ? "Choose a collection above to keep browsing."
              : "No products are listed in this collection yet."}
          </p>
        )}
      </section>
    </main>
  );
}
