import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { browserHasSupabase, usernameToEmail } from "@/lib/live-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import companyLogo from "@/assets/client/company-logo.png.asset.json";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { reason?: "unavailable" | "denied" } => {
    if (search["reason"] === "unavailable" || search["reason"] === "denied") {
      return { reason: search["reason"] };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Admin Login — Soni Rameshchandra & Sons" },
      { name: "description", content: "Admin sign in for Soni Rameshchandra & Sons." },
      { property: "og:title", content: "Admin Login — Soni Rameshchandra & Sons" },
      { property: "og:description", content: "Admin sign in for Soni Rameshchandra & Sons." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { reason } = Route.useSearch();
  const configured = browserHasSupabase();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setReady(true), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || busy) return;
    const fields = new FormData(event.currentTarget);
    const adminName = String(fields.get("adminName") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (!adminName || !password) {
      setError("Enter your admin name and password.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: usernameToEmail(adminName),
        password,
      });
      if (error) {
        setError(
          error.code === "invalid_credentials"
            ? "The admin name or password is incorrect."
            : error.status === 429
              ? "Too many sign-in attempts. Wait a moment and try again."
              : "The sign-in service is temporarily unavailable. Please try again.",
        );
        return;
      }
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("The sign-in service is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const message = !configured
    ? "Admin sign-in is unavailable until this deployment is connected to the shop’s Supabase project."
    : error ||
      (reason === "denied"
        ? "This account does not have admin access."
        : reason === "unavailable"
          ? "The site could not verify your admin access. Please try again."
          : "");

  return (
    <main className="flex min-h-screen items-center justify-center bg-deep px-4 text-deep-foreground">
      <form
        method="post"
        onSubmit={submit}
        aria-busy={busy}
        className="w-full max-w-sm space-y-5 border border-deep-foreground/20 bg-background p-8 text-foreground"
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={companyLogo.url} alt="Company logo" className="h-20 w-20 object-contain" />
          <h1 className="font-serif text-2xl uppercase">Admin Panel</h1>
          <p className="text-xs text-muted-foreground">Soni Rameshchandra &amp; Sons</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="u">Admin name</Label>
          <Input id="u" name="adminName" required autoComplete="username" disabled={!configured} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="p">Password</Label>
          <Input
            id="p"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            disabled={!configured}
          />
        </div>
        {message && (
          <p role="alert" className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={!configured || !ready || busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <Link to="/" className="block text-center text-xs text-muted-foreground hover:underline">
          Back to website
        </Link>
      </form>
    </main>
  );
}
