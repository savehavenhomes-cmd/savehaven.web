import { PropertyEditor } from "@/components/admin/property-editor";
import { requireAdmin } from "@/lib/admin";
import { getAdminEstateOptions } from "@/lib/properties";

export default async function NewPropertyPage() {
  const { supabase, user } = await requireAdmin();
  const estates = await getAdminEstateOptions(supabase);

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LISTINGS / NEW</p>
          <h1>Add a property</h1>
          <p>Save a draft first, then publish it when the details are ready.</p>
        </div>
      </div>
      <PropertyEditor
        userId={user.id}
        property={null}
        estates={estates}
        images={[]}
      />
    </div>
  );
}
