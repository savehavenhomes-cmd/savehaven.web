import "server-only";

import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError && !isAuthSessionMissingError(userError)) {
    throw new Error(`Could not verify the current user: ${userError.message}`);
  }

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(
      `Could not load the current user's role: ${profileError.message}`,
    );
  }

  if (profile?.role !== "admin") {
    redirect("/admin/login?error=admin-required");
  }

  return {
    supabase,
    user,
    profile,
  };
}
