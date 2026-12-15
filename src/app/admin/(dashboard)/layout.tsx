import Link from "next/link";
import {
  LayoutDashboard,
  CalendarDays,
  House,
  Plus,
  Trees,
} from "lucide-react";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { signOutAdmin } from "@/app/admin/actions";
import { AdminBrand } from "@/components/admin/admin-brand";
import { AdminMobileNavigation } from "@/components/admin/admin-mobile-navigation";
import { requireAdmin } from "@/lib/admin";

export const instant = false;

const navigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/properties", label: "Properties", icon: House },
  { href: "/admin/estates", label: "Estates", icon: Trees },
  { href: "/admin/bookings", label: "Agent bookings", icon: CalendarDays },
];

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const { profile, user } = await requireAdmin();

  return (
    <div className="admin-shell">
      <AdminMobileNavigation brand={<AdminBrand href="/admin" />}>
        <nav className="admin-nav" aria-label="Administration">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <Link className="admin-create-link" href="/admin/properties/new">
          <Plus size={16} aria-hidden="true" />
          Add a property
        </Link>
        <div className="admin-account">
          <span className="admin-avatar" aria-hidden="true">
            {(profile.full_name || user.email || "A").slice(0, 1).toUpperCase()}
          </span>
          <span className="admin-account-copy">
            <strong>{profile.full_name || "Administrator"}</strong>
            <small>{user.email}</small>
          </span>
          <form action={signOutAdmin}>
            <button type="submit" className="admin-signout">
              Sign out
            </button>
          </form>
        </div>
      </AdminMobileNavigation>
      <main className="admin-main">{children}</main>
    </div>
  );
}
