import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, User, ShoppingBag, ArrowRight, Truck, ShieldCheck, Heart, Leaf, Instagram, Facebook, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import storeVideo from "@/assets/store/store-walkthrough.mp4.asset.json";
import storePoster from "@/assets/store/store-poster.jpg.asset.json";
import companyLogo from "@/assets/client/company-logo.png.asset.json";
import product01 from "@/assets/client/product-01.jpg.asset.json";
import product02 from "@/assets/client/product-02.jpg.asset.json";
import product03 from "@/assets/client/product-03.jpg.asset.json";
import product04 from "@/assets/client/product-04.jpg.asset.json";
import product05 from "@/assets/client/product-05.jpg.asset.json";
import product06 from "@/assets/client/product-06.jpg.asset.json";
import product07 from "@/assets/client/product-07.jpg.asset.json";
import product08 from "@/assets/client/product-08.jpg.asset.json";
import product09 from "@/assets/client/product-09.jpg.asset.json";
import product10 from "@/assets/client/product-10.jpg.asset.json";
import product11 from "@/assets/client/product-11.jpg.asset.json";
import product12 from "@/assets/client/product-12.jpg.asset.json";
import packaging from "@/assets/packaging.jpg";
import pendant from "@/assets/pendant.jpg";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useRates, useProducts, useLiveUpdates } from "@/lib/live-data";
import { METALS, metalLabel, productPrice, metalValue, inr, type Metal } from "@/lib/pricing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Soni Rameshchandra & Sons — Fine Gold & Silver Jewelry" },
      { name: "description", content: "Fine gold and silver jewelry with live daily gold rates and custom silver craftsmanship." },
      { property: "og:title", content: "Soni Rameshchandra & Sons — Fine Gold & Silver Jewelry" },
      { property: "og:description", content: "Fine gold and silver jewelry with live daily gold rates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: storePoster.url },
      { name: "twitter:image", content: storePoster.url },
    ],
  }),
  component: Index,
});

function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
      <img src={companyLogo.url} alt="Soni Rameshchandra & Sons logo" width={275} height={275} className={`shrink-0 object-contain ${size === "lg" ? "h-20 w-20 md:h-32 md:w-32" : "h-12 w-12 md:h-16 md:w-16"}`} />
      <span className={`min-w-0 font-serif leading-tight ${size === "lg" ? "text-2xl md:text-3xl" : "text-lg md:text-xl"}`}>Soni Rameshchandra<br className="md:hidden" /> &amp; Sons</span>
    </div>
  );
}

function StoreFootage() {
  const ref = useRef<HTMLVideoElement>(null);
  const [motionOK, setMotionOK] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotionOK(false);
      ref.current?.pause();
    }
  }, []);
  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover object-center"
        src={storeVideo.url}
        poster={storePoster.url}
        autoPlay={motionOK}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="absolute bottom-4 right-5 flex items-center gap-2 md:bottom-5 md:right-6">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
        <span className="eyebrow text-[0.6rem] text-deep-foreground/80">Inside our store</span>
      </div>
    </>
  );
}

function OutlineBtn({ children, dark }: { children: string; dark?: boolean }) {
  return (
    <Button asChild variant="outline" className={`eyebrow h-auto min-h-11 max-w-full whitespace-normal border px-5 py-3 shadow-none md:px-6 ${dark ? "border-deep-foreground/60 bg-transparent text-deep-foreground hover:bg-deep-foreground hover:text-deep" : "border-primary bg-primary text-primary-foreground hover:bg-primary/85"}`}><a href="#collection">
      {children} <ArrowRight className="h-3.5 w-3.5" />
    </a></Button>
  );
}

const perks = [
  { icon: Truck, t: "Free Shipping", s: "On orders over $75" },
  { icon: ShieldCheck, t: "Secure Payments", s: "Shop with confidence" },
  { icon: Heart, t: "Easy Returns", s: "Within 14 days" },
  { icon: Leaf, t: "Sustainable Packaging", s: "A kinder tomorrow" },
];

function Index() {
  useLiveUpdates();
  const { data: rates } = useRates();
  const { data: products = [] } = useProducts();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = [{ label: "Shop", href: "#collection" }, { label: "Collections", href: "#collection" }, { label: "About", href: "#story" }, { label: "Contact", href: "#silver" }];
  return (
    <main className="bg-background text-foreground">
      {/* Nav */}
      <header className="bg-deep text-deep-foreground border-b border-deep-foreground/10">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:flex md:justify-between md:px-6 md:py-4">
          <Logo />
          <nav className="hidden gap-10 md:flex">
            {navigation.map((item) => (
              <a key={item.label} href={item.href} className="eyebrow hover:text-accent">{item.label}</a>
            ))}
          </nav>
          <div className="hidden shrink-0 items-center gap-5 md:flex">
            <Search className="h-4 w-4" /><User className="h-4 w-4" />
            <span className="relative"><ShoppingBag className="h-4 w-4" /><span className="absolute -right-2 -top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-deep-foreground text-[0.5rem] text-deep">0</span></span>
          </div>
          <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 hover:bg-deep-foreground/10 hover:text-deep-foreground md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="phone-menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
        </div>
        {menuOpen && <nav id="phone-menu" aria-label="Mobile navigation" className="grid grid-cols-2 border-t border-deep-foreground/10 px-4 py-2 md:hidden">
          {navigation.map((item) => <Button key={item.label} asChild variant="ghost" className="min-h-11 justify-start text-deep-foreground hover:bg-deep-foreground/10 hover:text-deep-foreground"><a href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a></Button>)}
          <Button asChild variant="ghost" className="min-h-11 justify-start text-deep-foreground hover:bg-deep-foreground/10 hover:text-deep-foreground"><Link to="/auth"><User />Admin login</Link></Button>
        </nav>}
      </header>

      {/* Live rates */}
      <div className="border-b border-deep-foreground/10 bg-deep text-deep-foreground">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-1.5 px-4 py-3 text-xs md:flex md:flex-wrap md:items-center md:justify-center md:gap-x-8 md:px-6 md:py-2">
          <span className="eyebrow col-span-2 pb-1 text-center text-accent md:pb-0">Today's rate / gram</span>
          {METALS.map((m) => <span className="flex min-w-0 justify-between gap-1 md:block" key={m.key}>{m.label}: <b>{rates ? inr(rates[`${m.key}_sell`]) : "—"}</b></span>)}
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <StoreFootage />
        <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/60 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-36">
          <p className="eyebrow flex items-center gap-3 text-deep-foreground/80"><span className="h-px w-8 bg-deep-foreground/50" />Fine Jewelry</p>
          <h1 className="mt-4 font-serif text-4xl uppercase leading-tight md:mt-5 md:text-6xl">Timeless.<br />Effortlessly Yours.</h1>
          <p className="mt-4 max-w-72 text-sm font-light leading-relaxed md:max-w-none">Elegant pieces for every chapter of your story.</p>
          <div className="mt-6 md:mt-8"><OutlineBtn dark>Discover the Collection</OutlineBtn></div>
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="scroll-mt-4 py-10 md:py-20">
        <div className="px-4 text-center">
          <p className="eyebrow flex items-center justify-center gap-3 text-muted-foreground"><span className="h-px w-8 bg-border" />Featured Collection<span className="h-px w-8 bg-border" /></p>
          <h2 className="mt-3 font-serif text-3xl uppercase md:text-4xl">The Ramesh Collection</h2>
          <p className="mt-2 text-sm">Designed for moments that matter.</p>
        </div>
        <div className="mx-auto mt-6 max-w-7xl px-4 md:mt-10 md:px-6">
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-6 md:grid-cols-4">
            {products.map((p) => (
              <article key={p.id} className="group min-w-0">
                <div className="overflow-hidden bg-card"><img src={p.image_url} alt={p.name} loading="lazy" width={1200} height={1500} className="aspect-[4/5] w-full object-contain transition-transform duration-700 motion-reduce:transition-none group-hover:scale-105" /></div>
                <p className="mt-3 break-words text-xs uppercase leading-relaxed md:mt-4">{p.name}</p>
                <p className="text-[0.65rem] text-muted-foreground">{p.section} · {metalLabel(p.metal)} · {p.weight_g}g</p>
                <p className="mt-1 text-sm font-medium">{rates ? inr(productPrice(rates, p.metal, p.weight_g, p.making_charge)) : "—"}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Calculator />

      {/* Story */}
      <section id="story" className="grid md:grid-cols-2">
        <img src={packaging} alt="Ramesh Boutique gift packaging" loading="lazy" width={1024} height={768} className="aspect-[4/3] h-full w-full object-cover" />
        <div className="relative flex flex-col justify-center overflow-hidden bg-secondary px-5 py-10 md:px-16 md:py-16">
          <svg className="pointer-events-none absolute -right-10 top-0 h-full w-1/2 text-accent/40" viewBox="0 0 200 400" fill="none"><path d="M180 0 C60 100 220 200 100 300 S 150 400 160 420" stroke="currentColor" /><path d="M200 20 C90 120 240 220 130 320" stroke="currentColor" /></svg>
          <p className="eyebrow flex items-center gap-3 text-muted-foreground">Our Story<span className="h-px w-8 bg-border" /></p>
          <h2 className="mt-4 font-serif text-3xl uppercase leading-tight md:text-4xl">Made to be<br />Remembered</h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">Thoughtfully designed pieces created to complement your everyday elegance.</p>
          <div className="mt-6"><OutlineBtn>Our Story</OutlineBtn></div>
        </div>
      </section>

      {/* Banner */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <img src={pendant} alt="" loading="lazy" width={1920} height={640} className="absolute inset-0 h-full w-full object-cover" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 md:flex-row md:gap-16 md:px-6 md:py-16">
          <Logo size="lg" />
          <div className="hidden h-24 w-px bg-deep-foreground/20 md:block" />
          <div className="text-center md:text-left">
            <p className="eyebrow text-xs leading-loose">Jewelry that speaks<br />without saying a word.</p>
            <div className="mt-6"><OutlineBtn dark>Explore Collection</OutlineBtn></div>
          </div>
        </div>
      </section>

      <SilverCraft />

      {/* Perks */}
      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-6 py-10 md:grid-cols-4">
        {perks.map(({ icon: I, t, s }, i) => (
          <div key={t} className={`flex flex-col items-center text-center ${i ? "md:border-l md:border-border" : ""}`}>
            <I className="h-5 w-5" strokeWidth={1.25} />
            <p className="eyebrow mt-3 text-[0.6rem] font-medium">{t}</p>
            <p className="mt-1 text-[0.7rem] text-muted-foreground">{s}</p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="bg-deep text-deep-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-4 py-10 md:grid-cols-4 md:gap-10 md:px-6 md:py-12">
          <div className="justify-self-start"><Logo /></div>
          <nav className="flex gap-8">{navigation.filter((item) => item.label !== "Collections").map((item) => <a key={item.label} href={item.href} className="eyebrow flex min-h-11 items-center text-[0.6rem] hover:text-accent">{item.label}</a>)}</nav>
          <div className="flex gap-5"><Instagram className="h-4 w-4" /><Facebook className="h-4 w-4" /></div>
          <form className="min-w-0" onSubmit={(e) => e.preventDefault()}>
            <p className="text-[0.65rem]">Join our newsletter</p>
            <div className="mt-3 flex border border-deep-foreground/40">
              <input type="email" aria-label="Newsletter email" placeholder="Your email address" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-deep-foreground/60 md:text-xs" />
              <Button variant="ghost" size="icon" aria-label="Subscribe" className="h-11 w-11 shrink-0 hover:bg-deep-foreground/10 hover:text-deep-foreground"><ArrowRight className="h-4 w-4" /></Button>
            </div>
          </form>
        </div>
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 px-4 pb-8 text-[0.6rem] leading-relaxed md:flex-row md:items-center md:justify-between md:px-6">
          <span>© 2026 SONI RAMESHCHANDRA & SONS. All rights reserved.</span>
          <span className="font-script text-lg text-accent">More than just jewelry ♡</span>
        </div>
      </footer>
    </main>
  );
}

function Calculator() {
  const { data: rates } = useRates();
  const [metal, setMetal] = useState<Metal>("gold_22k");
  const [weight, setWeight] = useState("10");
  const w = Number(weight) || 0;
  return (
    <section id="calculator" className="bg-secondary py-10 md:py-16">
      <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
        <p className="eyebrow text-muted-foreground">Live price</p>
        <h2 className="mt-2 font-serif text-3xl uppercase md:text-4xl">Gold &amp; Silver Calculator</h2>
        <div className="mt-6 grid gap-4 bg-background p-4 text-left md:mt-8 md:grid-cols-3 md:items-end md:p-6">
          <label className="text-xs">Metal
            <select value={metal} onChange={(e) => setMetal(e.target.value as Metal)} className="mt-1 h-11 w-full border border-input bg-background px-3 text-base md:text-sm">
              {METALS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </label>
          <label className="text-xs">Weight (grams)
            <input type="number" min={0} step="0.01" value={weight} onChange={(e) => setWeight(e.target.value)} className="mt-1 h-11 w-full border border-input bg-background px-3 text-base md:text-sm" />
          </label>
          <div className="text-center md:text-right">
            <p className="text-xs text-muted-foreground">Value at today's rate</p>
            <p className="font-serif text-3xl">{rates ? inr(metalValue(rates[`${metal}_sell`], w)) : "—"}</p>
          </div>
        </div>
        <p className="mt-3 text-[0.7rem] text-muted-foreground">Making charges extra. Rates updated daily by the shop.</p>
      </div>
    </section>
  );
}

const silverSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  phone: z.string().trim().regex(/^[0-9+\s-]{6,20}$/, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email").max(255).or(z.literal("")),
  city: z.string().trim().max(100),
  message: z.string().trim().max(1000),
});

function SilverCraft() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "", message: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = silverSchema.safeParse(form);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Check your details"); return; }
    setBusy(true);
    const { error } = await supabase.from("silver_inquiries").insert({
      name: r.data.name, phone: r.data.phone, email: r.data.email || null, city: r.data.city || null, message: r.data.message || null,
    });
    setBusy(false);
    if (error) { toast.error("Could not send. Please try again."); return; }
    toast.success("Thank you! We will call you soon.");
    setForm({ name: "", phone: "", email: "", city: "", message: "" });
  }
  const field = "h-11 min-w-0 w-full border border-input bg-background px-3 text-base md:text-sm";
  return (
    <section id="silver" className="py-10 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-2 md:items-center md:gap-10 md:px-6">
        <div className="min-w-0">
          <p className="eyebrow text-muted-foreground">Handmade for you</p>
          <h2 className="mt-3 font-serif text-3xl uppercase leading-tight md:text-4xl">Silver Craftsmanship</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Our artisans craft custom silver pieces — idols, utensils, gifts and jewelry — to your design. Share your details and we will call you.</p>
        </div>
        <form onSubmit={submit} className="grid min-w-0 gap-3 bg-secondary p-4 md:p-6">
          <input className={field} placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} />
          <input className={field} placeholder="Phone number *" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={20} />
          <input className={field} placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} />
          <input className={field} placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} maxLength={100} />
          <textarea className="min-h-24 w-full border border-input bg-background px-3 py-2 text-base md:text-sm" placeholder="What would you like us to craft?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={1000} />
          <Button type="submit" disabled={busy} className="eyebrow h-auto min-h-11 whitespace-normal border border-primary px-5 py-3">{busy ? "Sending…" : "Request a call back"}</Button>
        </form>
      </div>
    </section>
  );
}
