import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { CustomerAuthDialog, useCustomerSession } from "@/components/customer-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/silver-craftsmanship")({
  head: () => ({ meta: [{ title: "Silver Craftsmanship — Soni Rameshchandra & Sons" }] }),
  component: SilverCraftsmanship,
});

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  phone: z.string().trim().regex(/^[0-9+ -]{6,20}$/, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email").max(255).or(z.literal("")),
  city: z.string().trim().max(100),
  message: z.string().trim().max(1000),
  preferred_date: z.iso.date("Choose a callback date"),
  preferred_time: z.iso.time({ precision: -1, error: "Choose a callback time" }),
});

const fields = [
  { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name", maxLength: 100 },
  { name: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel", maxLength: 20 },
  { name: "email", label: "Email (optional)", type: "email", autoComplete: "email", maxLength: 255 },
  { name: "city", label: "City (optional)", type: "text", autoComplete: "address-level2", maxLength: 100 },
  { name: "preferred_date", label: "Preferred callback date", type: "date", required: true },
  { name: "preferred_time", label: "Preferred callback time (IST)", type: "time", required: true },
] as const;

function SilverCraftsmanship() {
  const [busy, setBusy] = useState(false);
  const { ready, signedIn } = useCustomerSession();
  const [authOpen, setAuthOpen] = useState(false);
  useEffect(() => { if (ready && !signedIn) setAuthOpen(true); }, [ready, signedIn]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signedIn) { setAuthOpen(true); return; }
    const form = event.currentTarget;
    const result = inquirySchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Check your details");
      return;
    }

    setBusy(true);
    try {
      const { data } = result;
      const { error } = await supabase.from("silver_inquiries").insert({
        ...data,
        email: data.email || null,
        city: data.city || null,
        message: data.message || null,
      });
      if (error) throw error;
      form.reset();
      toast.success("Request sent. The shop will contact you to confirm.");
    } catch {
      toast.error("Could not send your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const fieldClass = "mt-1 min-h-11 min-w-0 w-full rounded-md border border-input bg-background px-3 py-2 text-base";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="bg-deep text-deep-foreground">
        <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm hover:text-accent">
            <ArrowLeft className="size-4" /> Back to the shop
          </Link>
        </div>
      </header>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:py-16">
        <div>
          <h1 className="font-serif text-3xl uppercase leading-tight md:text-4xl">Silver Craftsmanship</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Request a callback about custom silver idols, utensils, gifts or jewelry.</p>
        </div>
        <CustomerAuthDialog open={authOpen} onOpenChange={setAuthOpen} />
        {signedIn ? (
        <form method="post" onSubmit={submit} aria-busy={busy} className="grid min-w-0 gap-4 bg-secondary p-4 sm:grid-cols-2 sm:p-6">
          {fields.map(({ name, label, ...props }) => (
            <label key={name} className="min-w-0 text-sm">
              {label}
              <input name={name} className={fieldClass} {...props} />
            </label>
          ))}
          <label className="text-sm sm:col-span-2">
            What would you like us to craft? (optional)
            <textarea name="message" className={`${fieldClass} min-h-24`} maxLength={1000} />
          </label>
          <Button type="submit" disabled={!ready || busy} className="min-h-11 whitespace-normal sm:col-span-2">
            {busy ? "Sending…" : "Request a callback"}
          </Button>
        </form>
        ) : (
          <div className="self-start bg-secondary p-5">
            <Button disabled={!ready} onClick={() => setAuthOpen(true)} className="min-h-11">
              Sign in or register
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
