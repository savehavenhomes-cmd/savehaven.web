import Image from "next/image";
import Link from "next/link";
import logo from "../../../assets/savehavenlogo.svg";

export function AdminBrand({ href }: { href: string }) {
  return (
    <Link className="admin-brand" href={href}>
      <Image
        src={logo}
        alt="Save Haven Homes"
        width={173}
        height={66}
        priority
        className="admin-brand-logo"
      />
      <span>ADMINISTRATION</span>
    </Link>
  );
}
