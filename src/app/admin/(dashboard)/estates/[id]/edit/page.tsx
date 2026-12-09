import { notFound } from "next/navigation";
import { EstateEditor } from "@/components/admin/estate-editor";
import { requireAdmin } from "@/lib/admin";

export default async function EditEstatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { supabase } = await requireAdmin();
  const { data: estate, error } = await supabase
    .from("estates")
    .select("id, name, description, location, features")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load this estate: ${error.message}`);
  }
  if (!estate) {
    notFound();
  }

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LISTINGS / ESTATES / EDIT</p>
          <h1>Edit {estate.name}</h1>
          <p>
            Changes to shared features are reflected on linked residential
            properties.
          </p>
        </div>
      </div>
      <EstateEditor estate={estate} saved={query.saved === "1"} />
    </div>
  );
}
