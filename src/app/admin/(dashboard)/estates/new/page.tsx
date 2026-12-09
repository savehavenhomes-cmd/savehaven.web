import { EstateEditor } from "@/components/admin/estate-editor";

export default function NewEstatePage() {
  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LISTINGS / ESTATES / NEW</p>
          <h1>Add an estate</h1>
          <p>Save its shared details before linking residential properties.</p>
        </div>
      </div>
      <EstateEditor estate={null} />
    </div>
  );
}
