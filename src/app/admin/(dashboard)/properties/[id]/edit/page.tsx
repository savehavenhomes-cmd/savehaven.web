import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyEditor } from "@/components/admin/property-editor";
import { changePropertyStatus } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import {
  getAdminEstateOptions,
  signPropertyImages,
  type PropertyRecord,
} from "@/lib/properties";

export default async function EditPropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string; warning?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { supabase, user } = await requireAdmin();
  const [{ data, error }, estates] = await Promise.all([
    supabase
      .from("properties")
      .select(
        "id, slug, title, description, property_type, estate_id, estate_features, location, area_sqm, price_ngn, title_type, title_verified, features, status, availability, updated_at, property_images(storage_path, alt_text, sort_order)",
      )
      .eq("id", id)
      .maybeSingle(),
    getAdminEstateOptions(supabase),
  ]);

  if (error) {
    throw new Error(`Could not load this property: ${error.message}`);
  }
  if (!data) {
    notFound();
  }

  const property = data as PropertyRecord;
  const images = await signPropertyImages(
    supabase,
    property.property_images ?? [],
    60 * 60,
  );
  const errorMessage =
    query.error === "images"
      ? "The property was saved, but its images could not be updated. Review the images and save again."
      : query.error === "incomplete"
        ? "Add a complete description and valid listing details before publishing."
        : undefined;
  const warningMessage =
    query.warning === "image-cleanup"
      ? "The property was saved, but one or more removed image files could not be deleted."
      : undefined;

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LISTINGS / EDIT</p>
          <h1>Edit property</h1>
          <p>Update listing details and control its public visibility.</p>
        </div>
        <div className="admin-heading-actions">
          {property.status === "published" && (
            <Link
              className="admin-button admin-button-secondary"
              href={`/properties/${property.slug}`}
              target="_blank"
            >
              View public listing
            </Link>
          )}
          {property.status === "published" ? (
            <form action={changePropertyStatus}>
              <input type="hidden" name="propertyId" value={property.id} />
              <input type="hidden" name="status" value="draft" />
              <button className="admin-button admin-button-secondary">
                Unpublish
              </button>
            </form>
          ) : property.status === "archived" ? (
            <form action={changePropertyStatus}>
              <input type="hidden" name="propertyId" value={property.id} />
              <input type="hidden" name="status" value="draft" />
              <button className="admin-button admin-button-secondary">
                Restore draft
              </button>
            </form>
          ) : (
            <form action={changePropertyStatus}>
              <input type="hidden" name="propertyId" value={property.id} />
              <input type="hidden" name="status" value="published" />
              <button className="admin-button admin-button-primary">
                Publish listing
              </button>
            </form>
          )}
        </div>
      </div>
      <div className="admin-property-meta">
        <span className={`admin-status status-${property.status}`}>
          {property.status}
        </span>
        <span>Public URL: /properties/{property.slug}</span>
      </div>
      <PropertyEditor
        userId={user.id}
        property={property}
        estates={estates}
        images={images}
        errorMessage={errorMessage}
        warningMessage={warningMessage}
        saved={query.saved === "1"}
      />
    </div>
  );
}
