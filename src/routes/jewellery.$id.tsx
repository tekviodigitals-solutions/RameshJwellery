import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { productColumns, type Product } from "@/lib/live-data";
import { brand, pageMetadata } from "@/lib/storefront";
import { metalLabel } from "@/lib/pricing";
import { ProductEstimate } from "@/components/store-catalog";
import { productWhatsApp, useEstimates, useFavourites } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { StoreEnquiry } from "@/components/store-enquiry";

export const Route = createFileRoute("/jewellery/$id")({
  loader: async ({ params }) => {
    if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(params.id)) throw notFound();
    const query = () => supabase.from("products");
    const result = await query()
      .select(productColumns)
      .eq("id", params.id)
      .eq("publication_status", "published")
      .maybeSingle();
    if (result.error?.code === "42703") {
      const legacy = await query()
        .select("id,name,section,image_url,metal,weight_g,making_charge,sort_order,created_at")
        .eq("id", params.id)
        .maybeSingle();
      if (legacy.error) throw legacy.error;
      if (!legacy.data) throw notFound();
      return legacy.data as Product;
    }
    if (result.error) throw result.error;
    if (!result.data) throw notFound();
    return result.data as Product;
  },
  head: ({ loaderData, params }) =>
    loaderData
      ? pageMetadata(
          loaderData.name,
          loaderData.description || `Explore ${loaderData.name} by ${brand.name}.`,
          `/jewellery/${params.id}`,
        )
      : {},
  component: ProductDetails,
  errorComponent: ProductUnavailable,
});

function ProductUnavailable({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <h1 className="font-serif text-3xl">Product details are temporarily unavailable</h1>
      <p className="mt-4 text-muted-foreground">
        Please try again or call the showroom to ask about this piece.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button
          onClick={async () => {
            await router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link to="/" hash="collection">
            Back to jewellery
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <a href={`tel:+${brand.phone}`}>Call the showroom</a>
        </Button>
      </div>
    </main>
  );
}

function ProductDetails() {
  const product = Route.useLoaderData();
  const favourites = useFavourites();
  const estimates = useEstimates([product]);
  const saved = favourites.ids.includes(product.id);
  const link = productWhatsApp(product);
  async function share() {
    try {
      const url = `${brand.canonical}/jewellery/${product.id}`;
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Product link copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error("Could not share this product.");
    }
  }
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
      <Link to="/" hash="collection" className="inline-flex min-h-11 items-center underline">
        Back to jewellery
      </Link>
      <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-12">
        <div className="min-w-0">
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                className="block w-full cursor-zoom-in bg-card"
                aria-label={`Enlarge ${product.name} photo`}
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  width={1200}
                  height={1500}
                  className="aspect-[4/5] max-h-[70vh] w-full object-contain"
                />
              </button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100%-2rem)] max-w-4xl">
              <DialogTitle>{product.name}</DialogTitle>
              <DialogDescription>Enlarged product photo</DialogDescription>
              <img
                src={product.image_url}
                alt={product.name}
                className="max-h-[65dvh] w-full object-contain"
              />
            </DialogContent>
          </Dialog>
          {product.video_url && (
            <video
              controls
              playsInline
              className="mt-4 w-full"
              src={product.video_url}
              preload="none"
              aria-label={`${product.name} video`}
            />
          )}
        </div>
        <div className="min-w-0">
          <h1 className="font-serif text-4xl">{product.name}</h1>
          <p className="mt-3">
            {metalLabel(product.metal)} · {product.weight_g} g
          </p>
          <p className="mt-2 break-all text-sm text-muted-foreground">
            Ref. {product.sku || product.id}
          </p>
          {product.description && <p className="mt-4 whitespace-pre-line">{product.description}</p>}
          <div className="mt-4">
            <ProductEstimate product={product} estimate={estimates.data?.[product.id]} details />
          </div>
          {product.availability === "sold_out" && <p className="mt-2">Sold out</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            {link && (
              <Button asChild className="min-h-11">
                <a href={link}>Check on WhatsApp</a>
              </Button>
            )}
            <Button variant="outline" className="min-h-11" asChild>
              <a href={`tel:+${brand.phone}`}>Call</a>
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              aria-pressed={saved}
              onClick={() => favourites.toggle(product.id)}
            >
              {saved ? "Remove favourite" : "Save favourite"}
            </Button>
            <Button variant="outline" className="min-h-11" onClick={share}>
              Share
            </Button>
          </div>
          <h2 className="mb-3 mt-7 font-serif text-2xl">Ask about this piece</h2>
          <StoreEnquiry kind="product" productId={product.id} />
        </div>
      </div>
    </main>
  );
}
