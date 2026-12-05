import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { CustomerAuthDialog, useCustomerSession } from "@/components/customer-auth";
import type { Product } from "@/lib/live-data";
import { inr, metalLabel, productPrice, type MetalRates } from "@/lib/pricing";

const showProductPrices = import.meta.env["VITE_SHOW_PRODUCT_PRICES"] !== "false";
const ownerNumber = (import.meta.env["VITE_WHATSAPP_NUMBER"] || "919819624399")
  .trim()
  .replace(/[+ ()-]/g, "");

function productInquiryUrl(name: string) {
  if (!ownerNumber || !/^[1-9][0-9]{6,14}$/.test(ownerNumber)) return undefined;
  const message = `Hi Soni Ramesh, I'm interested in ${name}. Could you tell me the current price?`;
  return `https://wa.me/${ownerNumber}?text=${encodeURIComponent(message)}`;
}

export function ProductGrid({
  products,
  rates,
}: {
  products: Product[];
  rates: MetalRates | undefined;
}) {
  const [authOpen, setAuthOpen] = useState(false);
  const { ready, signedIn } = useCustomerSession();

  return (
    <>
      <CustomerAuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => {
          const inquiryUrl = productInquiryUrl(p.name);
          const info = (
            <>
              <div className="overflow-hidden bg-card">
                <img
                  src={p.image_url}
                  alt={p.name}
                  loading="lazy"
                  width={1200}
                  height={1500}
                  className="aspect-[4/5] w-full object-contain transition-transform duration-700 motion-reduce:transition-none group-hover:scale-105"
                />
              </div>
              <p className="mt-3 break-words text-xs uppercase leading-relaxed md:mt-4">{p.name}</p>
              <p className="text-[0.65rem] text-muted-foreground">
                {p.section} · {metalLabel(p.metal)} · {p.weight_g}g
              </p>
              {showProductPrices && rates && (
                <p className="mt-1 text-sm font-medium">
                  Est. {inr(productPrice(rates, p.metal, p.weight_g, p.making_charge))}
                </p>
              )}
            </>
          );
          const card = (
            <>
              {info}
              <span className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-medium underline underline-offset-4">
                <MessageCircle className="size-4 shrink-0" /> Ask on WhatsApp
              </span>
            </>
          );
          const cardClass =
            "block w-full rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
          return (
            <article key={p.id} className="group min-w-0">
              {!inquiryUrl ? (
                info
              ) : signedIn ? (
                <a href={inquiryUrl} className={cardClass}>
                  {card}
                </a>
              ) : (
                <button
                  type="button"
                  className={cardClass}
                  disabled={!ready}
                  onClick={() => setAuthOpen(true)}
                >
                  {card}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
