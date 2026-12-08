"use client";

import { useActionState } from "react";
import { signInAdmin, type AdminActionState } from "@/app/admin/actions";

const initialState: AdminActionState = {};

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(
    signInAdmin,
    initialState,
  );

  return (
    <form className="admin-login-form" action={formAction}>
      <label>
        Email address
        <input type="email" name="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state.error && (
        <p className="admin-form-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="admin-button admin-button-primary" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
