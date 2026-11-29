import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function useCustomerSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);
  return {
    ready: session !== undefined,
    signedIn: Boolean(session?.user.phone && session.user.phone_confirmed_at),
  };
}

type Mode = "login" | "register" | "verify";

export function CustomerAuthDialog({
  open, onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [mode, setMode] = useState<Mode>("login");
  const [phoneInput, setPhoneInput] = useState("");
  const [verificationPhone, setVerificationPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function changeMode(next: Mode) {
    setError("");
    setMode(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const digits = phoneInput.trim().replace(/[ ()-]/g, "");
    const phone = /^\d{10}$/.test(digits) ? `+91${digits}` : digits;
    if (mode !== "verify" && !/^\+[1-9]\d{7,14}$/.test(phone)) {
      setError("Enter your 10-digit Indian mobile number or include your country code.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const password = String(form.get("password") ?? "");
      if (mode === "register") {
        const name = String(form.get("name") ?? "").trim();
        if (!name) {
          setError("Enter your full name.");
          return;
        }
        const result = await supabase.auth.signUp({ phone, password, options: { data: { full_name: name } } });
        if (result.error) {
          setError("Could not register. If you already have an account, sign in instead.");
          return;
        }
        if (!result.data.session?.user.phone_confirmed_at) {
          setVerificationPhone(phone);
          changeMode("verify");
          return;
        }
      } else if (mode === "verify") {
        const result = await supabase.auth.verifyOtp({
          phone: verificationPhone,
          token: String(form.get("code") ?? "").trim(),
          type: "sms",
        });
        if (result.error || !result.data.session?.user.phone_confirmed_at) {
          setError("That code could not be verified. Try again or request a new code.");
          return;
        }
      } else {
        const result = await supabase.auth.signInWithPassword({ phone, password });
        if (result.error?.code === "phone_not_confirmed") {
          setVerificationPhone(phone);
          changeMode("verify");
          setError("Check your SMS for the verification code or request a new code.");
          return;
        }
        if (result.error || !result.data.session?.user.phone_confirmed_at) {
          setError("Could not sign in. Check your phone number and password.");
          return;
        }
      }
      changeMode("login");
      onOpenChange(false);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.resend({ type: "sms", phone: verificationPhone });
      setError(error ? "Could not resend the code. Wait a moment and try again." : "A new code was requested. Check your SMS.");
    } catch {
      setError("Could not resend the code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "verify" ? "Verify your phone" : mode === "register" ? "Create your account" : "Sign in to continue";

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-lg p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {mode === "verify" ? `Enter the SMS code sent to ${verificationPhone}.` : "Sign in to ask about jewelry or request a callback."}
          </DialogDescription>
        </DialogHeader>
        <form key={mode} method="post" onSubmit={submit} className="grid gap-3">
          {mode === "register" && (
            <label className="grid gap-1 text-sm">Full name
              <Input name="name" required maxLength={100} autoComplete="name" className="min-h-11" />
            </label>
          )}
          {mode === "verify" ? (
            <label className="grid gap-1 text-sm">SMS code
              <Input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className="min-h-11" />
            </label>
          ) : (
            <>
              <label className="grid gap-1 text-sm">Phone number
                <Input name="phone" type="tel" required autoComplete="tel" maxLength={25} value={phoneInput} onChange={(event) => setPhoneInput(event.target.value)} className="min-h-11" />
              </label>
              <label className="grid gap-1 text-sm">Password
                <Input name="password" type="password" required minLength={mode === "register" ? 8 : undefined} autoComplete={mode === "register" ? "new-password" : "current-password"} className="min-h-11" />
              </label>
            </>
          )}
          {error && <p role="status" className="text-sm">{error}</p>}
          <Button type="submit" disabled={busy} className="min-h-11">
            {busy ? "Please wait…" : mode === "verify" ? "Verify phone" : mode === "register" ? "Register" : "Sign in"}
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {mode === "verify" && <Button type="button" variant="outline" disabled={busy} onClick={resend}>Resend code</Button>}
          <Button type="button" variant="ghost" disabled={busy} onClick={() => changeMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "New here? Register" : "Back to sign in"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
