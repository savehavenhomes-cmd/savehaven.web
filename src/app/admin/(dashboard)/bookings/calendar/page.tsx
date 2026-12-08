import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { localDateTimeToIso } from "@/lib/datetime";

const timeZone = "Africa/Lagos";

type SearchParams = Promise<{ week?: string }>;

function dateKeyInLagos(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const fields = Object.fromEntries(
    parts.map(({ type, value: partValue }) => [type, partValue]),
  );
  return `${fields.year}-${fields.month}-${fields.day}`;
}

function shiftDate(dateKey: string, days: number) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

function startOfCurrentWeek() {
  const today = dateKeyInLagos(new Date());
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  return shiftDate(today, -((weekday + 6) % 7));
}

function isValidDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export default async function AdminBookingCalendarPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const weekStart =
    params.week && isValidDateKey(params.week)
      ? params.week
      : startOfCurrentWeek();
  const start = localDateTimeToIso(`${weekStart}T00:00`, timeZone);
  const end = localDateTimeToIso(`${shiftDate(weekStart, 7)}T00:00`, timeZone);

  if (!start || !end) {
    throw new Error("Could not calculate the booking calendar date range.");
  }

  const { supabase } = await requireAdmin();
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(
      "id, customer_name, appointment_at, status, customer_timezone, properties(title), profiles!bookings_agent_id_fkey(full_name)",
    )
    .gte("appointment_at", start)
    .lt("appointment_at", end)
    .order("appointment_at", { ascending: true })
    .limit(250);

  if (error) {
    throw new Error(`Could not load the booking calendar: ${error.message}`);
  }

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(weekStart, index);
    return {
      date,
      bookings: (bookings ?? []).filter(
        (booking) => dateKeyInLagos(new Date(booking.appointment_at)) === date,
      ),
    };
  });
  const previousWeek = shiftDate(weekStart, -7);
  const nextWeek = shiftDate(weekStart, 7);
  const displayDate = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-NG", {
      ...options,
      timeZone,
    }).format(new Date(`${date}T12:00:00Z`));

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CUSTOMER APPOINTMENTS</p>
          <h1>Booking calendar</h1>
          <p>Weekly inspection and agent appointment schedule in Abuja time.</p>
        </div>
        <Link
          className="admin-button admin-button-secondary"
          href="/admin/bookings"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          List view
        </Link>
      </div>
      <section className="admin-panel">
        <div className="admin-calendar-navigation">
          <Link href={`/admin/bookings/calendar?week=${previousWeek}`}>
            <ChevronLeft size={15} aria-hidden="true" />
            Previous
          </Link>
          <strong>
            {displayDate(weekStart, { dateStyle: "medium" })} -{" "}
            {displayDate(shiftDate(weekStart, 6), { dateStyle: "medium" })}
          </strong>
          <Link href={`/admin/bookings/calendar?week=${nextWeek}`}>
            Next
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="admin-calendar-grid">
          {days.map(({ date, bookings: dayBookings }) => (
            <section className="admin-calendar-day" key={date}>
              <h2>
                <span>{displayDate(date, { weekday: "short" })}</span>
                {displayDate(date, { day: "numeric", month: "short" })}
              </h2>
              {dayBookings.length ? (
                <ul>
                  {dayBookings.map((booking) => {
                    const property = Array.isArray(booking.properties)
                      ? booking.properties[0]
                      : booking.properties;
                    const agent = Array.isArray(booking.profiles)
                      ? booking.profiles[0]
                      : booking.profiles;
                    return (
                      <li key={booking.id}>
                        <Link href={`/admin/bookings/${booking.id}`}>
                          <strong>
                            {new Intl.DateTimeFormat("en-NG", {
                              timeStyle: "short",
                              timeZone,
                            }).format(new Date(booking.appointment_at))}
                          </strong>
                          <span>{booking.customer_name}</span>
                          <small>
                            {property?.title ?? "Property unavailable"}
                          </small>
                          <small>{agent?.full_name ?? "Unassigned"}</small>
                          <span
                            className={`admin-status status-${booking.status}`}
                          >
                            {booking.status.replaceAll("_", " ")}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="admin-calendar-empty">No bookings</p>
              )}
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
