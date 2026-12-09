import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { changePropertyStatus } from "@/app/admin/actions";
import { AdminPagination } from "@/components/admin/pagination";
import { requireAdmin } from "@/lib/admin";

type SearchParams = Promise<{
  q?: string;
  status?: string;
  page?: string;
}>;

const validStatuses = ["draft", "published", "archived"] as const;
const pageSize = 25;

export default async function AdminPropertiesPage({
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
  const status = validStatuses.includes(
    params.status as (typeof validStatuses)[number],
  )
    ? (params.status as (typeof validStatuses)[number])
    : "";
  const { supabase } = await requireAdmin();

  let query = supabase
    .from("properties")
    .select(
      "id, slug, title, location, status, availability, price_ngn, updated_at, estates(name)",
      {
        count: "exact",
      },
    )
    .order("updated_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }
  if (search) {
    const safeSearch = search
      .replace(/[^a-zA-Z0-9\u00C0-\u024F\s'-]/g, " ")
      .trim()
      .slice(0, 100);
    if (safeSearch) {
      query = query.or(
        `title.ilike.%${safeSearch}%,location.ilike.%${safeSearch}%`,
      );
    }
  }

  const { data: properties, count, error } = await query;
  if (error) {
    throw new Error(`Could not load properties: ${error.message}`);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LISTINGS</p>
          <h1>Properties</h1>
          <p>Create, update, and control listings on the public website.</p>
        </div>
        <Link
          className="admin-button admin-button-primary"
          href="/admin/properties/new"
        >
          <Plus size={16} aria-hidden="true" />
          Add property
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
              placeholder="Search title or location"
              aria-label="Search title or location"
            />
          </label>
          <label className="admin-filter-select">
            <span className="sr-only">Filter by status</span>
            <select name="status" defaultValue={status}>
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <button className="admin-button admin-button-secondary">
            Apply filters
          </button>
        </form>

        {properties?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Visibility</th>
                  <th>Last updated</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {properties.map((property) => {
                  const estate = Array.isArray(property.estates)
                    ? property.estates[0]
                    : property.estates;
                  return (
                    <tr key={property.id}>
                      <td>
                        <strong>{property.title}</strong>
                        <small className="admin-table-secondary">
                          {property.location}
                        </small>
                        <small className="admin-table-secondary">
                          {estate?.name
                            ? `Estate: ${estate.name}`
                            : "Standalone"}
                        </small>
                      </td>
                      <td>
                        {new Intl.NumberFormat("en-NG", {
                          style: "currency",
                          currency: "NGN",
                          maximumFractionDigits: 0,
                        }).format(property.price_ngn)}
                      </td>
                      <td>{property.availability.replaceAll("_", " ")}</td>
                      <td>
                        <span
                          className={`admin-status status-${property.status}`}
                        >
                          {property.status}
                        </span>
                      </td>
                      <td>
                        {new Intl.DateTimeFormat("en-NG", {
                          dateStyle: "medium",
                        }).format(new Date(property.updated_at))}
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            className="admin-inline-link"
                            href={`/admin/properties/${property.id}/edit`}
                          >
                            Edit
                          </Link>
                          {property.status === "published" ? (
                            <form action={changePropertyStatus}>
                              <input
                                type="hidden"
                                name="propertyId"
                                value={property.id}
                              />
                              <input
                                type="hidden"
                                name="status"
                                value="draft"
                              />
                              <button
                                className="admin-text-button"
                                type="submit"
                              >
                                Unpublish
                              </button>
                            </form>
                          ) : property.status === "archived" ? (
                            <form action={changePropertyStatus}>
                              <input
                                type="hidden"
                                name="propertyId"
                                value={property.id}
                              />
                              <input
                                type="hidden"
                                name="status"
                                value="draft"
                              />
                              <button
                                className="admin-text-button"
                                type="submit"
                              >
                                Restore
                              </button>
                            </form>
                          ) : (
                            <form action={changePropertyStatus}>
                              <input
                                type="hidden"
                                name="propertyId"
                                value={property.id}
                              />
                              <input
                                type="hidden"
                                name="status"
                                value="published"
                              />
                              <button
                                className="admin-text-button"
                                type="submit"
                              >
                                Publish
                              </button>
                            </form>
                          )}
                          {property.status !== "archived" && (
                            <form action={changePropertyStatus}>
                              <input
                                type="hidden"
                                name="propertyId"
                                value={property.id}
                              />
                              <input
                                type="hidden"
                                name="status"
                                value="archived"
                              />
                              <button
                                className="admin-text-button danger"
                                type="submit"
                              >
                                Archive
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <h2>No properties found</h2>
            <p>
              {search || status
                ? "Try changing the search or filters."
                : "Create your first listing to get started."}
            </p>
          </div>
        )}
        <AdminPagination
          page={page}
          pageSize={pageSize}
          total={count ?? 0}
          pathname="/admin/properties"
          filters={{ q: search, status }}
        />
      </section>
    </div>
  );
}
