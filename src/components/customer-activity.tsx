import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const PAGE_SIZE = 25;
const activitySchema = z.object({
  total: z.number(),
  signed_in_today: z.number(),
  customers: z.array(z.object({
    id: z.string(),
    name: z.string().nullable(),
    phone: z.string(),
    created_at: z.string(),
    last_sign_in_at: z.string().nullable(),
  })),
});
const formatDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "short",
});

export function CustomerActivity() {
  const [page, setPage] = useState(0);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["customer-activity", page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("customer_activity", { page_number: page });
      if (error) throw error;
      return activitySchema.parse(data);
    },
    refetchInterval: 60_000,
  });

  return (
    <section className="mt-6 min-w-0 bg-background p-4 sm:p-6">
      <h2 className="font-serif text-2xl">Customers</h2>
      {isPending && <p className="mt-3 text-sm">Loading customer activity…</p>}
      {isError && <p role="alert" className="mt-3 text-sm">Could not load customer activity. <Button variant="link" onClick={() => void refetch()}>Try again</Button></p>}
      {data && <>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="bg-secondary p-4"><dt className="text-sm">Registered customers</dt><dd className="mt-1 text-2xl font-medium">{data.total}</dd></div>
          <div className="bg-secondary p-4"><dt className="text-sm">Customers who signed in today (IST)</dt><dd className="mt-1 text-2xl font-medium">{data.signed_in_today}</dd></div>
        </dl>
        {data.customers.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>
                <th scope="col" className="p-2">Name</th>
                <th scope="col" className="p-2">Phone</th>
                <th scope="col" className="p-2">Registered (IST)</th>
                <th scope="col" className="p-2">Last sign-in (IST)</th>
              </tr></thead>
              <tbody>
                {data.customers.map((customer) => (
                  <tr key={customer.id} className="border-t align-top">
                    <td className="min-w-24 break-words p-2">{customer.name || "—"}</td>
                    <td className="whitespace-nowrap p-2">{customer.phone.startsWith("+") ? customer.phone : `+${customer.phone}`}</td>
                    <td className="min-w-32 p-2">{formatDate.format(new Date(customer.created_at))}</td>
                    <td className="min-w-32 p-2">{customer.last_sign_in_at ? formatDate.format(new Date(customer.last_sign_in_at)) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="mt-4 text-sm text-muted-foreground">{page ? "No customers on this page." : "No verified customers yet."}</p>}
        {(page > 0 || data.total > PAGE_SIZE) && <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="px-2 text-sm">Page {page + 1}</span>
          <Button variant="outline" disabled={(page + 1) * PAGE_SIZE >= data.total} onClick={() => setPage(page + 1)}>Next</Button>
        </div>}
      </>}
    </section>
  );
}
