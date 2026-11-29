import { useState } from "react";
import { usePublicRates } from "@/lib/live-data";
import { availableSellingRate, inr, METALS, productPrice, type Metal } from "@/lib/pricing";

export function RateTimestamp({ timestamp }: { timestamp?: string | undefined }) {
  if (!timestamp || !Number.isFinite(Date.parse(timestamp))) return null;
  return (
    <time dateTime={timestamp}>
      Updated{" "}
      {new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(timestamp))}{" "}
      IST
    </time>
  );
}

export function StoreRateTable() {
  const { data: rates, isPending } = usePublicRates();
  return (
    <div className="max-w-xl bg-secondary p-5">
      <dl className="divide-y">
        {METALS.map(({ key, label }) => {
          const rate = rates?.[`${key}_sell`];
          return (
            <div key={key} className="flex items-center justify-between gap-4 py-3">
              <dt>{label}</dt>
              <dd>
                {availableSellingRate(rate)
                  ? `${inr(rate)} / gram`
                  : isPending
                    ? "Loading…"
                    : "Contact the showroom"}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">
        <RateTimestamp timestamp={rates?.updated_at} />
      </p>
    </div>
  );
}

export function Calculator() {
  const { data: rates } = usePublicRates();
  const [metal, setMetal] = useState<Metal>("gold_22k");
  const [weight, setWeight] = useState("10");
  const amount = rates ? productPrice(rates, metal, Number(weight), 0) : null;
  return (
    <section id="calculator" className="bg-secondary py-10 md:py-16">
      <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
        <h2 className="font-serif text-3xl uppercase md:text-4xl">Gold &amp; Silver Calculator</h2>
        <div className="mt-6 grid gap-4 bg-background p-4 text-left md:mt-8 md:grid-cols-3 md:items-end md:p-6">
          <label className="text-sm">
            Metal
            <select
              value={metal}
              onChange={(e) => setMetal(e.target.value as Metal)}
              className="mt-1 h-11 w-full border border-input bg-background px-3 text-base"
            >
              {METALS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Weight (grams)
            <input
              type="number"
              min={0.001}
              max={100000}
              step="0.001"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="mt-1 h-11 w-full border border-input bg-background px-3 text-base"
            />
          </label>
          <div className="text-center md:text-right">
            <p className="text-sm text-muted-foreground">Estimated raw metal value</p>
            <p className="font-serif text-3xl" aria-live="polite">
              {amount === null ? "—" : inr(amount)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Uses the store selling rate. Excludes making charges and tax. Exchange and buyback
          valuations are quoted by the showroom.
        </p>
      </div>
    </section>
  );
}
