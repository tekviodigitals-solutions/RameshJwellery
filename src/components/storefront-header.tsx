import { Link } from "@tanstack/react-router";
import { Menu, User, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import goldEmblem from "@/assets/gold-emblem.webp";
import { Button } from "@/components/ui/button";
import { CustomerAuthDialog, useCustomerSession } from "@/components/customer-auth";
import { supabase } from "@/integrations/supabase/client";
import { metalCategories, metalGroups } from "@/lib/catalog";
import type { Product } from "@/lib/live-data";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
      <img
        src={goldEmblem}
        alt="Soni Rameshchandra & Sons logo"
        width={224}
        height={224}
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

export function StorefrontHeader({ products }: { products: Product[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const { ready, signedIn } = useCustomerSession();

  async function accountAction() {
    if (!signedIn) {
      setAuthOpen(true);
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) toast.error("Could not sign out. Please try again.");
  }
  return (
    <>
      <header className="border-b border-border bg-background text-foreground">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:flex md:justify-between md:px-6 md:py-4">
          <Link to="/" aria-label="Soni Rameshchandra & Sons home">
            <Logo />
          </Link>
          <nav className="hidden gap-6 lg:flex">
            <Link to="/shop" className="eyebrow hover:text-primary hover:underline">
              Shop
            </Link>
            {metalGroups.map((metal) => (
              <details
                key={metal.slug}
                className="group relative"
                onMouseEnter={(event) => { event.currentTarget.open = true; }}
                onMouseLeave={(event) => {
                  if (!event.currentTarget.contains(document.activeElement)) event.currentTarget.open = false;
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.currentTarget.open = false;
                    event.currentTarget.querySelector("summary")?.focus();
                  }
                }}
              >
                <summary className="eyebrow cursor-pointer list-none hover:text-primary hover:underline">
                  {metal.label}
                </summary>
                <div className="absolute left-0 top-full z-20 min-w-44 pt-2">
                  <div className="max-h-[65vh] overflow-auto border border-border bg-background p-2 shadow-md">
                    {metalCategories(metal, products).map(({ slug, label }) => (
                      <Link
                        key={slug}
                        to="/shop/$category"
                        params={{ category: slug }}
                        onClick={(event) => {
                          const menu = event.currentTarget.closest("details");
                          if (menu) menu.open = false;
                        }}
                        className="block rounded-sm px-3 py-2 text-sm hover:bg-secondary"
                        activeProps={{ className: "font-semibold" }}
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              </details>
            ))}
            <Link to="/" hash="story" className="eyebrow hover:text-primary hover:underline">
              About
            </Link>
            <Link to="/silver-craftsmanship" className="eyebrow hover:text-primary hover:underline">
              Silver Craftsmanship
            </Link>
          </nav>
          <Button
            variant="ghost"
            className="hidden min-h-11 lg:inline-flex"
            disabled={!ready}
            onClick={accountAction}
          >
            <User />
            {signedIn ? "Sign out" : "Sign in or register"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0 hover:bg-secondary hover:text-foreground lg:hidden"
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
            className="grid grid-cols-2 border-t border-border px-4 py-2 lg:hidden"
          >
            <Link
              to="/shop"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center px-3 text-sm"
            >
              Shop
            </Link>
            <Link
              to="/"
              hash="story"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center px-3 text-sm"
            >
              About
            </Link>
            <Link
              to="/silver-craftsmanship"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center px-3 text-sm"
            >
              Silver Craftsmanship
            </Link>
            <Button
              variant="ghost"
              className="min-h-11 justify-start text-foreground hover:bg-secondary hover:text-foreground"
              disabled={!ready}
              onClick={() => {
                setMenuOpen(false);
                void accountAction();
              }}
            >
              <User />
              {signedIn ? "Sign out" : "Sign in or register"}
            </Button>
            {metalGroups.map((metal) => (
              <details key={metal.slug} className="col-span-2 border-t border-border">
                <summary className="cursor-pointer px-3 py-3 text-sm font-medium">{metal.label}</summary>
                <div className="grid grid-cols-2">
                  {metalCategories(metal, products).map(({ slug, label }) => (
                    <Link
                      key={slug}
                      to="/shop/$category"
                      params={{ category: slug }}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-11 min-w-0 items-center break-words px-3 text-sm"
                      activeProps={{ className: "font-semibold" }}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </details>
            ))}
          </nav>
        )}
      </header>

      <CustomerAuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
