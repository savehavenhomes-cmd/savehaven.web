import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin";

export default async function AdminEstatesPage() {
  const { supabase } = await requireAdmin();
  const { data: estates, error } = await supabase
    .from("estates")
    .select("id, name, location, features")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Could not load estates: ${error.message}`);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LISTINGS / ESTATES</p>
          <h1>Estates</h1>
          <p>
            Manage shared features inherited by linked residential properties.
          </p>
        </div>
        <Link
          className="admin-button admin-button-primary"
          href="/admin/estates/new"
        >
          <Plus size={16} aria-hidden="true" />
          Add estate
        </Link>
      </div>

      <section className="admin-panel">
        {estates?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Estate</th>
                  <th>Shared features</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {estates.map((estate) => (
                  <tr key={estate.id}>
                    <td>
                      <strong>{estate.name}</strong>
                      <small className="admin-table-secondary">
                        {estate.location}
                      </small>
                    </td>
                    <td>{estate.features.length}</td>
                    <td>
                      <Link
                        className="admin-inline-link"
                        href={`/admin/estates/${estate.id}/edit`}
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <h2>No estates yet</h2>
            <p>Create an estate before linking residential properties to it.</p>
          </div>
        )}
      </section>
    </div>
  );
}
