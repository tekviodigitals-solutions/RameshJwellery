import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { browserHasSupabase } from "@/lib/live-data";

async function checkAdminAccess() {
  if (!browserHasSupabase()) return "unavailable";
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      return error.name === "AuthSessionMissingError" || error.status === 401
        ? "sign-in"
        : "unavailable";
    }
    if (!data.user) return "sign-in";

    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (role.error) return "unavailable";
    if (role.data === true) return "allowed";

    if (!data.user.phone_confirmed_at) await supabase.auth.signOut();
    return "denied";
  } catch {
    return "unavailable";
  }
}

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const access = await checkAdminAccess();
    if (access === "allowed") return;
    throw redirect({
      to: "/auth",
      search: access === "sign-in" ? {} : { reason: access },
      replace: true,
    });
  },
  component: () => <Outlet />,
});
