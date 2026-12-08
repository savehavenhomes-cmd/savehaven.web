import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingEditor } from "@/components/admin/booking-editor";
import { requireAdmin } from "@/lib/admin";

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [
    { data: booking, error: bookingError },
    { data: agents, error: agentsError },
    { data: events, error: eventsError },
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, customer_name, customer_email, customer_phone, customer_note, admin_notes, customer_timezone, appointment_at, status, agent_id, created_at, properties(title, location, slug)",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("role", "agent")
      .order("full_name", { ascending: true }),
    supabase
      .from("booking_events")
      .select(
        "id, event_type, details, created_at, profiles!booking_events_actor_id_fkey(full_name)",
      )
      .eq("booking_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (bookingError || agentsError || eventsError) {
    throw new Error(
      `Could not load booking details: ${[
        bookingError,
        agentsError,
        eventsError,
      ]
        .filter(Boolean)
        .map((error) => error?.message)
        .join("; ")}`,
    );
  }
  if (!booking) {
    notFound();
  }

  const property = Array.isArray(booking.properties)
    ? booking.properties[0]
    : booking.properties;

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">BOOKINGS / MANAGE</p>
          <h1>{booking.customer_name}</h1>
          <p>Manage the requested appointment and agent assignment.</p>
        </div>
        <Link
          className="admin-button admin-button-secondary"
          href="/admin/bookings"
        >
          Back to bookings
        </Link>
      </div>
      <div className="admin-booking-layout">
        <div className="admin-booking-primary">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Appointment details</h2>
                <p>Reference {booking.id}</p>
              </div>
              <span className={`admin-status status-${booking.status}`}>
                {booking.status.replaceAll("_", " ")}
              </span>
            </div>
            <dl className="admin-detail-list">
              <div>
                <dt>Property</dt>
                <dd>{property?.title ?? "Property unavailable"}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{property?.location ?? "—"}</dd>
              </div>
              <div>
                <dt>Preferred time</dt>
                <dd>
                  {new Intl.DateTimeFormat("en-NG", {
                    dateStyle: "full",
                    timeStyle: "short",
                    timeZone: booking.customer_timezone || "Africa/Lagos",
                  }).format(new Date(booking.appointment_at))}{" "}
                  ({booking.customer_timezone || "Africa/Lagos"})
                </dd>
              </div>
              <div>
                <dt>Customer email</dt>
                <dd>
                  <a href={`mailto:${booking.customer_email}`}>
                    {booking.customer_email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Customer phone</dt>
                <dd>
                  <a href={`tel:${booking.customer_phone}`}>
                    {booking.customer_phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Customer note</dt>
                <dd>{booking.customer_note || "No additional details."}</dd>
              </div>
            </dl>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Update booking</h2>
                <p>Changes are recorded in the booking history.</p>
              </div>
            </div>
            <BookingEditor
              booking={{
                id: booking.id,
                status: booking.status,
                agent_id: booking.agent_id,
                admin_notes: booking.admin_notes,
                appointment_at: booking.appointment_at,
                customer_timezone: booking.customer_timezone,
              }}
              agents={agents ?? []}
            />
          </section>
        </div>
        <aside className="admin-panel admin-booking-history">
          <div className="admin-panel-heading">
            <div>
              <h2>Activity history</h2>
              <p>Booking status and agent changes.</p>
            </div>
          </div>
          {events?.length ? (
            <ol>
              {events.map((event) => {
                const actor = Array.isArray(event.profiles)
                  ? event.profiles[0]
                  : event.profiles;
                const details = event.details as Record<string, unknown>;
                const from =
                  typeof details.from === "string"
                    ? details.from.replaceAll("_", " ")
                    : "";
                const to =
                  typeof details.to === "string"
                    ? details.to.replaceAll("_", " ")
                    : "";
                return (
                  <li key={event.id}>
                    <strong>{event.event_type.replaceAll("_", " ")}</strong>
                    {from && to && (
                      <span>
                        {from} → {to}
                      </span>
                    )}
                    <small>
                      {actor?.full_name || "System"} ·{" "}
                      {new Intl.DateTimeFormat("en-NG", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Africa/Lagos",
                      }).format(new Date(event.created_at))}
                    </small>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="admin-empty">No activity recorded yet.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
