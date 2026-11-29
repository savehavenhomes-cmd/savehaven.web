import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

export function SiteHeader() {
  return (
    <header className="border-brand-navy/10 sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        <Wordmark />
        <nav
          className="text-brand-navy hidden items-center gap-7 text-sm font-semibold md:flex"
          aria-label="Main navigation"
        >
          <Link href="/properties" className="hover:text-brand-maroon">
            Properties
          </Link>
          <Link href="/about" className="hover:text-brand-maroon">
            About
          </Link>
          <Link href="/contact" className="hover:text-brand-maroon">
            Contact
          </Link>
          <Link href="/login" className="hover:text-brand-maroon">
            Sign in
          </Link>
          <Link
            href="/properties"
            className="bg-brand-maroon rounded-md px-5 py-3 text-white"
          >
            Find a property
          </Link>
        </nav>
      </div>
    </header>
  );
}
