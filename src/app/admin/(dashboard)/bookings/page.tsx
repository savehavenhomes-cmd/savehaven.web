import Link from "next/link";
import { CalendarDays, Search } from "lucide-react";
import { AdminPagination } from "@/components/admin/pagination";
import { requireAdmin } from "@/lib/admin";

type SearchParams = Promise<{
  q?: string;
  status?: string;
  page?: string;
}>;

const statuses = [
  "requested",
  "confirmed",
  "reschedule_requested",
  "completed",
  "cancelled",
  "no_show",
] as const;
const pageSize = 25;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const page = Math.max(
    1,
    Math.min(500, Number.parseInt(params.page ?? "1", 10) || 1),
  );
  const status = statuses.includes(params.status as (typeof statuses)[number])
    ? (params.status as (typeof statuses)[number])
    : "";
  const { supabase } = await requireAdmin();

  let query = supabase
    .from("bookings")
    .select(
      "id, customer_name, customer_email, customer_phone, appointment_at, customer_timezone, status, agent_id, properties(title, location), profiles!bookings_agent_id_fkey(full_name)",
      { count: "exact" },
    )
    .order("appointment_at", { ascending: true })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }
  if (search) {
    const safeSearch = search
      .replace(/[^a-zA-Z0-9\u00C0-\u024F\s@.+-]/g, " ")
      .trim()
      .slice(0, 100);
    if (safeSearch) {
      query = query.or(
        `customer_name.ilike.%${safeSearch}%,customer_email.ilike.%${safeSearch}%`,
      );
    }
  }

  const { data: bookings, count, error } = await query;
  if (error) {
    throw new Error(`Could not load bookings: ${error.message}`);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CUSTOMER APPOINTMENTS</p>
          <h1>Agent bookings</h1>
          <p>
            Review inspection requests, coordinate agents, and track outcomes.
          </p>
        </div>
        <Link
          className="admin-button admin-button-secondary"
          href="/admin/bookings/calendar"
        >
          <CalendarDays size={16} aria-hidden="true" />
          Week calendar
        </Link>
      </div>
      <section className="admin-panel">
        <form className="admin-filter-form" method="get">
          <label className="admin-search-field">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Search customer name or email"
              aria-label="Search customer name or email"
            />
          </label>
          <label className="admin-filter-select">
            <span className="sr-only">Filter by booking status</span>
            <select name="status" defaultValue={status}>
              <option value="">All statuses</option>
              {statuses.map((item) => (
                <option value={item} key={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <button className="admin-button admin-button-secondary">
            Apply filters
          </button>
        </form>
        {bookings?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Property</th>
                  <th>Preferred appointment</th>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const property = Array.isArray(booking.properties)
                    ? booking.properties[0]
                    : booking.properties;
                  const agent = Array.isArray(booking.profiles)
                    ? booking.profiles[0]
                    : booking.profiles;
                  return (
                    <tr key={booking.id}>
                      <td>
                        <strong>{booking.customer_name}</strong>
                        <small className="admin-table-secondary">
                          {booking.customer_email}
                        </small>
                      </td>
                      <td>
                        {property?.title ?? "Property unavailable"}
                        <small className="admin-table-secondary">
                          {property?.location}
                        </small>
                      </td>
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
                          className="admin-inline-link"
                          href={`/admin/bookings/${booking.id}`}
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <h2>No bookings found</h2>
            <p>
              {search || status
                ? "Try changing the search or filters."
                : "New inspection requests will appear here."}
            </p>
          </div>
        )}
        <AdminPagination
          page={page}
          pageSize={pageSize}
          total={count ?? 0}
          pathname="/admin/bookings"
          filters={{ q: search, status }}
        />
      </section>
    </div>
  );
}
