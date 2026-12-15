import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { AdminBrand } from "@/components/admin/admin-brand";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError && !isAuthSessionMissingError(userError)) {
    throw new Error(
      `Could not check the current session: ${userError.message}`,
    );
  }

  if (user) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (error) {
      throw new Error(`Could not verify your account: ${error.message}`);
    }
    if (profile?.role === "admin") {
      redirect("/admin");
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <AdminBrand href="/" />
        {params.error === "admin-required" && (
          <p className="admin-form-error" role="alert">
            This account does not have administrator access.
          </p>
        )}
        <AdminLoginForm />
      </div>
    </main>
  );
}
