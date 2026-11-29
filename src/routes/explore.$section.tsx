import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CatalogGrid } from "@/components/store-catalog";
import { Calculator, StoreRateTable } from "@/components/store-rates";
import { StoreEnquiry } from "@/components/store-enquiry";
import { useLiveUpdates, useProducts, useStorefrontContent } from "@/lib/live-data";
import { areas, brand, pageMetadata, showroomMedia, whatsapp, type Area } from "@/lib/storefront";

function areaExists(section: string): section is Area {
  return Object.hasOwn(areas, section);
}

export const Route = createFileRoute("/explore/$section")({
  beforeLoad: ({ params }) => {
    if (!areaExists(params.section)) throw notFound();
    return { section: params.section };
  },
  head: ({ params }) =>
    areaExists(params.section)
      ? params.section === "favourites"
        ? {
            meta: [{ title: `Favourites — ${brand.name}` }, { name: "robots", content: "noindex" }],
          }
        : pageMetadata(
            areas[params.section].title,
            areas[params.section].description,
            `/explore/${params.section}`,
          )
      : {},
  component: Explore,
});

function Explore() {
  const { section } = Route.useRouteContext();
  const entry = areas[section];
  const { data: content } = useStorefrontContent();
  const edit = content?.[section];
  const contact = whatsapp(`Hi Soni Ramesh, I'd like to ask about ${entry.title.toLowerCase()}.`);
  return (
    <main className="min-h-screen">
      <header className="bg-deep text-deep-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Link to="/" className="inline-flex min-h-14 items-center hover:text-accent">
            {brand.name}
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16">
        <h1 className="font-serif text-4xl md:text-5xl">{edit?.title || entry.title}</h1>
        <p className="mt-4 max-w-2xl whitespace-pre-line text-muted-foreground">
          {edit?.body || entry.description}
        </p>
        <div className="mt-7">
          {"catalog" in entry && <AreaCatalog key={section} section={section} />}
          {section === "metal-rates" && <StoreRateTable />}
          {section === "calculator" && <Calculator />}
          {section === "craftsmanship" && (
            <nav className="flex flex-wrap gap-4">
              <Link className="underline" to="/silver-craftsmanship">
                Silver Craftsmanship
              </Link>
              <Link
                className="underline"
                to="/explore/$section"
                params={{ section: "custom-jewellery" }}
              >
                Custom jewellery requests
              </Link>
            </nav>
          )}
          {section === "showroom" && (
            <video
              className="mb-8 aspect-[9/16] max-h-[70vh] w-full max-w-sm bg-deep object-contain"
              controls
              playsInline
              preload="none"
              src={edit?.media_url || showroomMedia.video}
              poster={showroomMedia.poster}
              aria-label="Showroom video tour"
            />
          )}
          {"request" in entry && (
            <div className="max-w-3xl">
              <StoreEnquiry kind={entry.request} />
            </div>
          )}
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <a className="inline-flex min-h-11 items-center underline" href={`tel:+${brand.phone}`}>
            Call the showroom
          </a>
          {contact && (
            <a className="inline-flex min-h-11 items-center underline" href={contact}>
              Ask on WhatsApp
            </a>
          )}
          {(section === "showroom" || section === "contact") && (
            <p className="inline-flex min-h-11 items-center text-sm">{brand.city}</p>
          )}
        </div>
      </div>
    </main>
  );
}

function AreaCatalog({ section }: { section: Area }) {
  useLiveUpdates();
  const { data: products = [], isError, isPending } = useProducts();
  if (isPending) return <p role="status">Loading jewellery…</p>;
  if (isError)
    return (
      <p role="status">
        The catalogue is temporarily unavailable. Contact the showroom for availability.
      </p>
    );
  const matching = products.filter((product) => {
    const group = `${product.section} ${product.collection ?? ""}`.toLowerCase();
    switch (section) {
      case "gold-jewellery":
        return product.metal.startsWith("gold_");
      case "silver-jewellery":
        return product.metal === "silver";
      case "bridal-jewellery":
        return group.includes("bridal");
      case "coins-and-bullion":
        return /coin|bullion/.test(group);
      case "new-arrivals":
        return product.new_arrival;
      default:
        return true;
    }
  });
  return <CatalogGrid products={matching} favouritesOnly={section === "favourites"} searchable />;
}
