import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Heart, Instagram, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { CatalogGrid } from "@/components/store-catalog";
import { Calculator } from "@/components/store-rates";
import companyLogo from "@/assets/client/company-logo.png.asset.json";
import packaging from "@/assets/packaging.jpg";
import necklace from "@/assets/necklace.jpg";
import { useState } from "react";
import { useProducts, useLiveUpdates, useStorefrontContent } from "@/lib/live-data";
import { areas, brand, pageMetadata, showroomMedia } from "@/lib/storefront";

export const Route = createFileRoute("/")({
  head: () => {
    const head = pageMetadata(
      "Fine Gold & Silver Jewellery",
      "Mumbai family jeweller since 1967. Browse gold, silver and bridal jewellery, see store rates and plan your visit.",
      "/",
    );
    return {
      ...head,
      meta: [
        ...head.meta,
        { property: "og:image", content: new URL(showroomMedia.poster, brand.canonical).href },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "JewelryStore",
            name: brand.name,
            url: brand.canonical,
            sameAs: [brand.instagram],
            telephone: `+${brand.phone}`,
            foundingDate: "1967",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Mumbai",
              addressRegion: "Maharashtra",
              addressCountry: "IN",
            },
          }),
        },
      ],
    };
  },
  component: Index,
});

function Logo() {
  return (
    <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
      <img
        src={companyLogo.url}
        alt="Soni Rameshchandra & Sons logo"
        width={275}
        height={275}
        className="size-12 shrink-0 object-contain md:size-14"
      />
      <span className="min-w-0 font-serif text-lg leading-tight md:text-xl">
        Soni Rameshchandra
        <br className="md:hidden" /> &amp; Sons
      </span>
    </div>
  );
}

const collectionPages = [
  "gold-jewellery",
  "silver-jewellery",
  "bridal-jewellery",
  "coins-and-bullion",
  "new-arrivals",
] as const;
const servicePages = [
  "our-legacy",
  "craftsmanship",
  "custom-jewellery",
  "gold-exchange",
  "metal-rates",
  "calculator",
  "showroom",
  "contact",
] as const;

const collectionMenus = ["Shop", "Collections"] as const;
const navLinkClass =
  "flex min-h-11 items-center px-3 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary";

function CollectionLinks({ shop, onSelect }: { shop: boolean; onSelect?: () => void }) {
  return (
    <ul>
      {shop && (
        <li>
          {onSelect ? (
            <a href="#collection" className={navLinkClass} onClick={onSelect}>
              Browse all jewellery
            </a>
          ) : (
            <NavigationMenuLink href="#collection" className={navLinkClass}>
              Browse all jewellery
            </NavigationMenuLink>
          )}
        </li>
      )}
      {collectionPages.map((section) => {
        const link = (
          <Link
            to="/explore/$section"
            params={{ section }}
            className={navLinkClass}
            onClick={onSelect}
          >
            {areas[section].title}
          </Link>
        );
        return (
          <li key={section}>
            {onSelect ? link : <NavigationMenuLink asChild>{link}</NavigationMenuLink>}
          </li>
        );
      })}
    </ul>
  );
}

function Index() {
  useLiveUpdates();
  const { data: products = [], isPending, isError } = useProducts();
  const { data: content } = useStorefrontContent();
  const [menuOpen, setMenuOpen] = useState(false);
  const hero = content?.["hero"];
  const posts = Object.entries(content ?? {}).filter(
    ([key, item]) =>
      /^instagram-[1-3]$/.test(key) &&
      /^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+\/?$/.test(item.body),
  );
  return (
    <main className="bg-background text-foreground">
      <header className="relative z-20 border-b border-border bg-background text-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Logo />
          <NavigationMenu
            aria-label="Main navigation"
            className="hidden lg:flex"
            delayDuration={100}
          >
            <NavigationMenuList>
              {collectionMenus.map((label) => (
                <NavigationMenuItem key={label}>
                  <NavigationMenuTrigger className="h-11 px-3">{label}</NavigationMenuTrigger>
                  <NavigationMenuContent className="w-56 p-2 md:w-56">
                    <CollectionLinks shop={label === "Shop"} />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
              <NavigationMenuItem>
                <NavigationMenuLink href="#story" className={navLinkClass}>
                  About
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link to="/silver-craftsmanship" className={navLinkClass}>
                    Silver Craftsmanship
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          <div className="hidden shrink-0 items-center gap-1 lg:flex">
            <Button variant="ghost" size="icon" className="size-11" asChild>
              <Link
                to="/explore/$section"
                params={{ section: "favourites" }}
                aria-label="Favourites"
              >
                <Heart />
              </Link>
            </Button>
            <Button className="min-h-11" asChild>
              <Link to="/explore/$section" params={{ section: "showroom" }}>
                Visit Showroom
              </Link>
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 shrink-0 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="phone-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
        <nav
          id="phone-menu"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          className="border-t border-border px-4 py-2 lg:hidden"
        >
          {menuOpen && (
            <>
              {collectionMenus.map((label) => (
                <details key={label} name="mobile-collection-menu" className="group">
                  <summary
                    className={`${navLinkClass} cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden`}
                  >
                    {label}
                    <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="ml-3 border-l border-border pl-2">
                    <CollectionLinks shop={label === "Shop"} onSelect={() => setMenuOpen(false)} />
                  </div>
                </details>
              ))}
              <a href="#story" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                About
              </a>
              <Link
                to="/silver-craftsmanship"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Silver Craftsmanship
              </Link>
              <Link
                to="/explore/$section"
                params={{ section: "favourites" }}
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Favourites
              </Link>
              <Link
                to="/explore/$section"
                params={{ section: "showroom" }}
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Visit Showroom
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="bg-secondary">
        <div className="mx-auto grid max-w-7xl md:grid-cols-2 md:px-6 md:py-8">
          <img
            src={necklace}
            alt="Gold pendant necklace on natural linen"
            width={896}
            height={752}
            fetchPriority="high"
            className="aspect-[4/3] w-full object-cover md:order-2 md:aspect-auto md:h-full"
          />
          <div className="flex flex-col items-start justify-center px-5 py-9 md:min-h-[30rem] md:py-14 md:pl-7 md:pr-10 lg:pl-12">
            <a
              href="#story"
              className="eyebrow text-muted-foreground underline-offset-4 hover:underline"
            >
              Mumbai family jewellers since 1967
            </a>
            <h1 className="mt-4 max-w-lg font-serif text-5xl leading-[0.95] md:text-6xl xl:text-7xl">
              {hero?.title || "Gold & Silver Jewellery"}
            </h1>
            <p className="mt-5 text-sm leading-relaxed">{brand.tagline}</p>
            {hero?.body && <p className="mt-3 max-w-md text-sm leading-relaxed">{hero.body}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 md:mt-8">
              <Button asChild className="min-h-11">
                <Link to="/explore/$section" params={{ section: "gold-jewellery" }}>
                  Explore Gold Jewellery <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Link
                to="/explore/$section"
                params={{ section: "metal-rates" }}
                className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                Gold &amp; Silver Rates
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="scroll-mt-4 py-10 md:py-20">
        <div className="px-4 text-center">
          <p className="eyebrow flex items-center justify-center gap-3 text-muted-foreground">
            <span className="h-px w-8 bg-border" />
            Featured Collection
            <span className="h-px w-8 bg-border" />
          </p>
          <h2 className="mt-3 font-serif text-3xl uppercase md:text-4xl">The Ramesh Collection</h2>
          <p className="mt-2 text-sm">Designed for moments that matter.</p>
        </div>
        <div className="mx-auto mt-6 max-w-7xl px-4 md:mt-10 md:px-6">
          {isPending ? (
            <p role="status">Loading jewellery…</p>
          ) : isError ? (
            <p role="status">The catalogue is temporarily unavailable. Please call the showroom.</p>
          ) : (
            <CatalogGrid
              products={products.filter((product) => product.featured !== false)}
              searchable
            />
          )}
          <nav id="collections" aria-label="Collections" className="mt-8 flex flex-wrap gap-2">
            {collectionPages.map((section) => (
              <Button key={section} variant="outline" asChild className="min-h-11">
                <Link to="/explore/$section" params={{ section }}>
                  {areas[section].title}
                </Link>
              </Button>
            ))}
          </nav>
        </div>
      </section>

      <Calculator />

      {/* Story */}
      <section id="story" className="grid md:grid-cols-2">
        <img
          src={packaging}
          alt="Ramesh Boutique gift packaging"
          loading="lazy"
          width={1024}
          height={768}
          className="aspect-[4/3] h-full w-full object-cover"
        />
        <div className="relative flex flex-col justify-center overflow-hidden bg-secondary px-5 py-10 md:px-16 md:py-16">
          <svg
            className="pointer-events-none absolute -right-10 top-0 h-full w-1/2 text-accent/40"
            viewBox="0 0 200 400"
            fill="none"
          >
            <path d="M180 0 C60 100 220 200 100 300 S 150 400 160 420" stroke="currentColor" />
            <path d="M200 20 C90 120 240 220 130 320" stroke="currentColor" />
          </svg>
          <p className="eyebrow flex items-center gap-3 text-muted-foreground">
            Our Story
            <span className="h-px w-8 bg-border" />
          </p>
          <h2 className="mt-4 font-serif text-3xl uppercase leading-tight md:text-4xl">
            Made to be
            <br />
            Remembered
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            {content?.["our-legacy"]?.body || areas["our-legacy"].description}
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link to="/explore/$section" params={{ section: "our-legacy" }}>
                Our Legacy
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-3xl">From our showroom</h2>
          <a
            href={brand.instagram}
            className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
          >
            <Instagram className="size-4" />
            Follow @srs_gold
          </a>
        </div>
        {posts.length > 0 && (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {posts.map(([key, post]) => (
              <a key={key} href={post.body} className="block bg-secondary p-4 underline">
                {post.media_url && (
                  <img
                    src={post.media_url}
                    alt=""
                    width={400}
                    height={400}
                    loading="lazy"
                    className="mb-3 aspect-square w-full object-contain"
                  />
                )}
                {post.title}
              </a>
            ))}
          </div>
        )}
        <p className="mt-3 text-sm text-muted-foreground">{brand.city}</p>
        <Button className="mt-4 min-h-11" asChild>
          <Link to="/explore/$section" params={{ section: "showroom" }}>
            See the showroom tour
          </Link>
        </Button>
      </section>

      <footer className="border-t border-border bg-secondary text-foreground">
        <div className="mx-auto grid max-w-7xl gap-7 px-4 py-10 md:grid-cols-3 md:px-6 md:py-12">
          <div>
            <Logo />
            <p className="mt-3 text-sm">{brand.tagline}</p>
          </div>
          <nav aria-label="Showroom and services" className="grid grid-cols-2 gap-x-3">
            {servicePages.map((section) => (
              <Link
                key={section}
                to="/explore/$section"
                params={{ section }}
                className="flex min-h-10 items-center text-sm hover:text-accent"
              >
                {areas[section].title}
              </Link>
            ))}
          </nav>
          <div className="text-sm">
            <p>{brand.city}</p>
            <a
              href={`tel:+${brand.phone}`}
              className="mt-2 inline-flex min-h-11 items-center underline"
            >
              Call the showroom
            </a>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 pb-8 text-xs md:px-6">
          <span>© 2026 Soni Rameshchandra &amp; Sons</span>
          <Link to="/auth" className="hover:text-accent">
            Admin login
          </Link>
        </div>
      </footer>
    </main>
  );
}
