import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Instagram, Menu, Pause, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogGrid } from "@/components/store-catalog";
import { Calculator, RateTimestamp } from "@/components/store-rates";
import companyLogo from "@/assets/client/company-logo.png.asset.json";
import packaging from "@/assets/packaging.jpg";
import pendant from "@/assets/pendant.jpg";
import { useEffect, useRef, useState } from "react";
import { usePublicRates, useProducts, useLiveUpdates, useStorefrontContent } from "@/lib/live-data";
import { availableSellingRate, METALS, inr } from "@/lib/pricing";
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

function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
      <img
        src={companyLogo.url}
        alt="Soni Rameshchandra & Sons logo"
        width={275}
        height={275}
        className={`shrink-0 object-contain ${size === "lg" ? "h-20 w-20 md:h-32 md:w-32" : "h-12 w-12 md:h-16 md:w-16"}`}
      />
      <span
        className={`min-w-0 font-serif leading-tight ${size === "lg" ? "text-2xl md:text-3xl" : "text-lg md:text-xl"}`}
      >
        Soni Rameshchandra
        <br className="md:hidden" /> &amp; Sons
      </span>
    </div>
  );
}

function StoreFootage({ source }: { source: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!video) return;
    const update = () => {
      if (motion.matches) video.pause();
      else void video.play().catch(() => undefined);
    };
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [source]);

  return (
    <>
      <video
        ref={ref}
        className={
          source === showroomMedia.video
            ? "absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[62%] lg:w-[54%]"
            : "absolute inset-0 h-full w-full object-cover object-center"
        }
        src={source}
        poster={showroomMedia.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="absolute bottom-4 right-4 z-10 size-11 bg-background text-foreground"
        aria-label={playing ? "Pause hero video" : "Play hero video"}
        onClick={() => {
          const video = ref.current;
          if (!video) return;
          if (video.paused) void video.play().catch(() => undefined);
          else video.pause();
        }}
      >
        {playing ? <Pause /> : <Play />}
      </Button>
    </>
  );
}

function OutlineBtn({ children, dark }: { children: string; dark?: boolean }) {
  return (
    <Button
      asChild
      variant="outline"
      className={`eyebrow h-auto min-h-11 max-w-full whitespace-normal border px-5 py-3 shadow-none md:px-6 ${dark ? "border-deep-foreground/60 bg-transparent text-deep-foreground hover:bg-deep-foreground hover:text-deep" : "border-primary bg-primary text-primary-foreground hover:bg-primary/85"}`}
    >
      <a href="#collection">{children}</a>
    </Button>
  );
}

const navigation = [
  { label: "Shop", href: "#collection" },
  { label: "Collections", href: "#collections" },
  { label: "About", href: "#story" },
];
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

function Index() {
  useLiveUpdates();
  const { data: rates } = usePublicRates();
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
      {/* Nav */}
      <header className="bg-deep text-deep-foreground border-b border-deep-foreground/10">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:flex md:justify-between md:px-6 md:py-4">
          <Logo />
          <nav className="hidden gap-6 lg:flex">
            {navigation.map((item) => (
              <a key={item.label} href={item.href} className="eyebrow hover:text-accent">
                {item.label}
              </a>
            ))}
            <Link to="/silver-craftsmanship" className="eyebrow hover:text-accent">
              Silver Craftsmanship
            </Link>
          </nav>
          <Button variant="ghost" className="hidden min-h-11 lg:inline-flex" asChild>
            <Link to="/explore/$section" params={{ section: "favourites" }}>
              <Heart />
              Favourites
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0 hover:bg-deep-foreground/10 hover:text-deep-foreground lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="phone-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
        {menuOpen && (
          <nav
            id="phone-menu"
            aria-label="Mobile navigation"
            className="grid grid-cols-2 border-t border-deep-foreground/10 px-4 py-2 lg:hidden"
          >
            {navigation.map((item) => (
              <Button
                key={item.label}
                asChild
                variant="ghost"
                className="min-h-11 justify-start text-deep-foreground hover:bg-deep-foreground/10 hover:text-deep-foreground"
              >
                <a href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              </Button>
            ))}
            <Link
              to="/silver-craftsmanship"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center px-3 text-sm"
            >
              Silver Craftsmanship
            </Link>
            <Link
              to="/explore/$section"
              params={{ section: "favourites" }}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center px-3 text-sm"
            >
              Favourites
            </Link>
          </nav>
        )}
      </header>

      {/* Live rates */}
      <div className="border-b border-deep-foreground/10 bg-deep text-deep-foreground">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-1.5 px-4 py-3 text-xs md:flex md:flex-wrap md:items-center md:justify-center md:gap-x-8 md:px-6 md:py-2">
          <span className="eyebrow col-span-2 pb-1 text-center text-accent md:pb-0">
            Shop selling rate / gram
          </span>
          {METALS.map((m) => (
            <span className="flex min-w-0 justify-between gap-1 md:block" key={m.key}>
              {m.label}:{" "}
              <b>
                {rates && availableSellingRate(rates[`${m.key}_sell`])
                  ? inr(rates[`${m.key}_sell`])
                  : "—"}
              </b>
            </span>
          ))}
          {rates?.updated_at && (
            <span className="col-span-2 text-center text-deep-foreground/80">
              <RateTimestamp timestamp={rates.updated_at} />
            </span>
          )}
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <StoreFootage source={hero?.media_url || showroomMedia.video} />
        <div
          className={
            hero?.media_url && hero.media_url !== showroomMedia.video
              ? "pointer-events-none absolute inset-0 bg-gradient-to-r from-deep via-deep/60 to-transparent"
              : "pointer-events-none absolute inset-0 bg-gradient-to-r from-deep via-deep/60 to-transparent sm:from-[38%] sm:via-[54%] lg:from-[46%] lg:via-[59%]"
          }
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-[4.5rem] pt-14 md:px-6 md:py-36">
          <p className="eyebrow flex items-center gap-3 text-deep-foreground/80">
            <span className="h-px w-8 bg-deep-foreground/50" />
            Fine Jewelry
          </p>
          <h1 className="mt-4 font-serif text-4xl uppercase leading-tight md:mt-5 md:text-6xl">
            {hero?.title || "Gold & Silver Jewellery"}
          </h1>
          <p className="mt-4 max-w-72 text-sm font-light leading-relaxed md:max-w-none">
            {brand.tagline}
          </p>
          {hero?.body && <p className="mt-3 max-w-md text-sm leading-relaxed">{hero.body}</p>}
          <div className="mt-6 md:mt-8">
            <OutlineBtn dark>Discover the Collection</OutlineBtn>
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

      {/* Banner */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <img
          src={pendant}
          alt=""
          loading="lazy"
          width={1920}
          height={640}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 md:flex-row md:gap-16 md:px-6 md:py-16">
          <Logo size="lg" />
          <div className="hidden h-24 w-px bg-deep-foreground/20 md:block" />
          <div className="text-center md:text-left">
            <p className="eyebrow text-xs leading-loose">{brand.tagline}</p>
            <div className="mt-6">
              <OutlineBtn dark>Explore Collection</OutlineBtn>
            </div>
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

      <footer className="bg-deep text-deep-foreground">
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
