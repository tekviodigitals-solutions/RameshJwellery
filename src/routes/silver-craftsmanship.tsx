import { createFileRoute, Link } from "@tanstack/react-router";
import { StoreEnquiry } from "@/components/store-enquiry";
import { pageMetadata } from "@/lib/storefront";

export const Route = createFileRoute("/silver-craftsmanship")({
  head: () =>
    pageMetadata(
      "Silver Craftsmanship",
      "Request a callback about custom silver idols, utensils, gifts or jewellery.",
      "/silver-craftsmanship",
    ),
  component: SilverCraftsmanship,
});

function SilverCraftsmanship() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="bg-deep text-deep-foreground">
        <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
          <Link to="/" className="inline-flex min-h-11 items-center text-sm hover:text-accent">
            Back to the shop
          </Link>
        </div>
      </header>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:py-16">
        <div>
          <h1 className="font-serif text-3xl uppercase leading-tight md:text-4xl">
            Silver Craftsmanship
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Request a callback about custom silver idols, utensils, gifts or jewellery.
          </p>
        </div>
        <StoreEnquiry kind="silver" />
      </section>
    </main>
  );
}
