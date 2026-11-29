import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

export function SiteFooter() {
  return (
    <footer className="bg-brand-navy text-white">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="[&_span]:text-brand-sand [&_a]:text-white">
              <Wordmark />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
              Secure, transparent real estate ownership across Nigeria.
            </p>
          </div>
          <nav
            className="grid grid-cols-2 gap-3 text-sm"
            aria-label="Footer navigation"
          >
            <Link href="/properties">Properties</Link>
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <div className="text-sm text-white/70">
            <p>© 2026 Save Haven Homes.</p>
            <div className="mt-3 flex gap-4">
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
