import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { EnquiryKind } from "@/lib/storefront";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .max(25)
    .regex(/^[+0-9 ()-]+$/)
    .refine((s) => /^\d{10,15}$/.test(s.replace(/\D/g, ""))),
  email: z.string().trim().email().max(255).or(z.literal("")),
  message: z.string().trim().max(1000),
  date: z.iso.date().or(z.literal("")),
  time: z.iso.time({ precision: -1 }).or(z.literal("")),
});

export function StoreEnquiry({ kind, productId }: { kind: EnquiryKind; productId?: string }) {
  const scheduled = ["silver", "appointment", "callback"].includes(kind);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<
    "ready" | "sending" | "sent" | "failed" | "invalid" | "limited"
  >("ready");
  useEffect(() => setReady(true), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const result = schema.safeParse({ date: "", time: "", ...values });
    if (!result.success || (scheduled && (!result.data.date || !result.data.time))) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    try {
      const data = result.data;
      const { error } = await supabase.rpc("submit_store_enquiry", {
        kind,
        customer_name: data.name,
        customer_phone: data.phone,
        customer_email: data.email || null,
        customer_message: data.message || null,
        visit_date: data.date || null,
        visit_time: data.time || null,
        item_id: productId ?? null,
      });
      if (error) {
        setStatus(
          error.code === "P0001" ? "limited" : error.code === "22023" ? "invalid" : "failed",
        );
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  const feedback = {
    ready: "",
    sending: "",
    sent: "Request received. The showroom will contact you to confirm.",
    failed: "We could not send the request. Please try again or call the showroom.",
    invalid: "Check your phone number and any selected date and time.",
    limited: "Too many requests. Please wait or call the showroom.",
  };
  const input =
    "mt-1 min-h-11 min-w-0 w-full rounded-md border border-input bg-background px-3 py-2 text-base";
  return (
    <form
      method="post"
      onSubmit={submit}
      aria-busy={status === "sending"}
      className="grid min-w-0 gap-4 bg-secondary p-4 sm:grid-cols-2 sm:p-6"
    >
      <label className="min-w-0 text-sm">
        Full name
        <input name="name" required maxLength={100} autoComplete="name" className={input} />
      </label>
      <label className="min-w-0 text-sm">
        Phone number
        <input
          name="phone"
          type="tel"
          required
          maxLength={25}
          autoComplete="tel"
          className={input}
        />
      </label>
      <label className="min-w-0 text-sm sm:col-span-2">
        Email (optional)
        <input name="email" type="email" maxLength={255} autoComplete="email" className={input} />
      </label>
      {scheduled && (
        <>
          <label className="min-w-0 text-sm">
            Preferred date
            <input name="date" type="date" required className={input} />
          </label>
          <label className="min-w-0 text-sm">
            Preferred time (IST)
            <input name="time" type="time" required className={input} />
          </label>
        </>
      )}
      <label className="min-w-0 text-sm sm:col-span-2">
        Your requirements (optional)
        <textarea name="message" maxLength={1000} className={`${input} min-h-24`} />
      </label>
      <p className="text-sm text-muted-foreground sm:col-span-2">
        We use your contact details to respond to this request.
      </p>
      <Button
        type="submit"
        disabled={!ready || status === "sending"}
        className="min-h-11 sm:col-span-2"
      >
        {status === "sending" ? "Sending…" : "Send request"}
      </Button>
      {feedback[status] && (
        <p role="status" className="text-sm sm:col-span-2">
          {feedback[status]}
        </p>
      )}
    </form>
  );
}
