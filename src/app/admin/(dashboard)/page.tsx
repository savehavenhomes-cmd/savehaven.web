import Link from "next/link";
import { ArrowRight, CalendarClock, House, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin";

export default async function AdminDashboard() {
  const { supabase } = await requireAdmin();
  const [
    { count: publishedCount, error: publishedError },
    { count: draftCount, error: draftError },
    { count: requestedCount, error: requestedError },
    { data: upcomingBookings, error: upcomingError },
  ] = await Promise.all([
    supabase
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "requested"),
    supabase
      .from("bookings")
      .select(
        "id, customer_name, appointment_at, customer_timezone, status, properties(title), profiles!bookings_agent_id_fkey(full_name)",
      )
      .gte("appointment_at", new Date().toISOString())
      .not("status", "in", "(cancelled,completed,no_show)")
      .order("appointment_at", { ascending: true })
      .limit(6),
  ]);

  const queryErrors = [
    publishedError,
    draftError,
    requestedError,
    upcomingError,
  ].filter(Boolean);

  if (queryErrors.length) {
    throw new Error(
      `Could not load dashboard data: ${queryErrors.map((error) => error?.message).join("; ")}`,
    );
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">OVERVIEW</p>
          <h1>Good day</h1>
          <p>Here is what needs your attention today.</p>
        </div>
        <Link
          className="admin-button admin-button-primary"
          href="/admin/properties/new"
        >
          <Plus size={16} aria-hidden="true" />
          Add property
        </Link>
      </div>

      <section className="admin-stat-grid" aria-label="Platform overview">
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <House size={18} aria-hidden="true" />
          </span>
          <p>Published properties</p>
          <strong>{publishedCount ?? 0}</strong>
          <Link href="/admin/properties?status=published">Manage listings</Link>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <House size={18} aria-hidden="true" />
          </span>
          <p>Draft properties</p>
          <strong>{draftCount ?? 0}</strong>
          <Link href="/admin/properties?status=draft">Review drafts</Link>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <CalendarClock size={18} aria-hidden="true" />
          </span>
          <p>New booking requests</p>
          <strong>{requestedCount ?? 0}</strong>
          <Link href="/admin/bookings?status=requested">Review requests</Link>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Upcoming agent bookings</h2>
            <p>Upcoming visits and appointments that need coordination.</p>
          </div>
          <Link href="/admin/bookings" className="admin-inline-link">
            All bookings <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {upcomingBookings?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Property</th>
                  <th>Date and time</th>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {upcomingBookings.map((booking) => {
                  const property = Array.isArray(booking.properties)
                    ? booking.properties[0]
                    : booking.properties;
                  const agent = Array.isArray(booking.profiles)
                    ? booking.profiles[0]
                    : booking.profiles;

                  return (
                    <tr key={booking.id}>
                      <td>{booking.customer_name}</td>
                      <td>{property?.title ?? "Property unavailable"}</td>
                      <td>
                        {new Intl.DateTimeFormat("en-NG", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: booking.customer_timezone || "Africa/Lagos",
                        }).format(new Date(booking.appointment_at))}
                      </td>
                      <td>{agent?.full_name ?? "Unassigned"}</td>
                      <td>
                        <span
                          className={`admin-status status-${booking.status}`}
                        >
                          {booking.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/admin/bookings/${booking.id}`}
                          className="admin-inline-link"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-empty">There are no upcoming bookings.</p>
        )}
      </section>
    </div>
  );
}
