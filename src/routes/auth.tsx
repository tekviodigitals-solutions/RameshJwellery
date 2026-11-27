import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { usernameToEmail } from "@/lib/live-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import companyLogo from "@/assets/client/company-logo.png.asset.json";

export const Route = createFileRoute("/auth")({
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
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) { toast.error("Enter name and password"); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(username), password });
    setBusy(false);
    if (error) { toast.error("Wrong name or password"); return; }
    navigate({ to: "/admin", replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-deep px-4 text-deep-foreground">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 border border-deep-foreground/20 bg-background p-8 text-foreground">
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={companyLogo.url} alt="Company logo" className="h-20 w-20 object-contain" />
          <h1 className="font-serif text-2xl uppercase">Admin Panel</h1>
          <p className="text-xs text-muted-foreground">Soni Rameshchandra &amp; Sons</p>
        </div>
        <div className="space-y-2"><Label htmlFor="u">Admin name</Label><Input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></div>
        <div className="space-y-2"><Label htmlFor="p">Password</Label><Input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></div>
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        <Link to="/" className="block text-center text-xs text-muted-foreground hover:underline">Back to website</Link>
      </form>
    </main>
  );
}
