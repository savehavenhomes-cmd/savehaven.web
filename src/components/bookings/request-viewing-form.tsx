"use client";

import { useActionState, useRef } from "react";
import {
  requestPropertyViewing,
  type AdminActionState,
} from "@/app/admin/actions";

const initialState: AdminActionState = {};

export function RequestViewingForm({ propertyId }: { propertyId: string }) {
  const [state, formAction, pending] = useActionState(
    requestPropertyViewing,
    initialState,
  );
  const timeZoneRef = useRef<HTMLInputElement>(null);

  return (
    <form
      className="public-booking-form"
      action={formAction}
      onSubmit={() => {
        if (timeZoneRef.current) {
          timeZoneRef.current.value =
            Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
        }
      }}
    >
      <input type="hidden" name="propertyId" value={propertyId} />
      <input
        ref={timeZoneRef}
        type="hidden"
        name="timezone"
        value="Africa/Lagos"
      />
      {state.error && (
        <p className="admin-form-error" role="alert">
          {state.error}
        </p>
      )}
      {state.notice && (
        <p className="admin-form-success" role="status">
          {state.notice}
        </p>
      )}
      <label className="admin-field">
        Your name
        <input
          name="customerName"
          autoComplete="name"
          required
          minLength={2}
          maxLength={120}
        />
      </label>
      <label className="admin-field">
        Email address
        <input
          name="customerEmail"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <label className="admin-field">
        Phone number
        <input
          name="customerPhone"
          type="tel"
          autoComplete="tel"
          required
          minLength={7}
          maxLength={40}
        />
      </label>
      <label className="admin-field">
        Preferred inspection time
        <input type="datetime-local" name="appointmentLocal" required />
        <small>Your selected time is saved in your local time zone.</small>
      </label>
      <label className="admin-field">
        Additional details (optional)
        <textarea name="note" rows={3} maxLength={2000} />
      </label>
      <button className="button button-primary" disabled={pending}>
        {pending ? "Sending request..." : "Request an inspection"}
      </button>
    </form>
  );
}
