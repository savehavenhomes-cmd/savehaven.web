"use client";

import { useActionState } from "react";
import { saveBookingChanges, type AdminActionState } from "@/app/admin/actions";
import { formatLocalDateTime } from "@/lib/datetime";

const initialState: AdminActionState = {};

type BookingStatus =
  | "requested"
  | "confirmed"
  | "reschedule_requested"
  | "completed"
  | "cancelled"
  | "no_show";

const transitions: Record<BookingStatus, BookingStatus[]> = {
  requested: ["confirmed", "reschedule_requested", "cancelled"],
  confirmed: ["reschedule_requested", "completed", "cancelled", "no_show"],
  reschedule_requested: ["confirmed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};

export function BookingEditor({
  booking,
  agents,
}: {
  booking: {
    id: string;
    status: BookingStatus;
    agent_id: string | null;
    appointment_at: string;
    customer_timezone: string;
    admin_notes: string;
  };
  agents: { id: string; full_name: string | null; email: string | null }[];
}) {
  const [state, formAction, pending] = useActionState(
    saveBookingChanges,
    initialState,
  );
  const options = [booking.status, ...transitions[booking.status]];

  return (
    <form className="admin-booking-form" action={formAction}>
      <input type="hidden" name="bookingId" value={booking.id} />
      <input type="hidden" name="timeZone" value={booking.customer_timezone} />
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
        Appointment date and time ({booking.customer_timezone})
        <input
          type="datetime-local"
          name="appointmentLocal"
          required
          defaultValue={formatLocalDateTime(
            booking.appointment_at,
            booking.customer_timezone,
          )}
        />
        <small>
          Enter the appointment time in the customer&apos;s original time zone.
        </small>
      </label>
      <label className="admin-field">
        Booking status
        <select name="status" defaultValue={booking.status}>
          {options.map((status) => (
            <option value={status} key={status}>
              {status.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <label className="admin-field">
        Assigned agent
        <select name="agentId" defaultValue={booking.agent_id ?? ""}>
          <option value="">Unassigned</option>
          {agents.map((agent) => (
            <option value={agent.id} key={agent.id}>
              {agent.full_name || agent.email || "Agent"}
            </option>
          ))}
        </select>
        <small>
          Appointments within one hour of another active booking are blocked.
        </small>
      </label>
      <label className="admin-field">
        Internal notes
        <textarea
          name="adminNotes"
          rows={5}
          maxLength={4000}
          defaultValue={booking.admin_notes}
        />
        <small>Visible only to administrators.</small>
      </label>
      <button className="admin-button admin-button-primary" disabled={pending}>
        {pending ? "Saving..." : "Save booking"}
      </button>
    </form>
  );
}
