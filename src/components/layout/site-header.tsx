import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Wordmark />
        <nav className="header-nav" aria-label="Main navigation">
          <Link href="#properties">Explore Lands</Link>
          <Link href="#locations">Locations</Link>
          <Link href="#why-land">Why Choose Us</Link>
          <Link href="#about">About Us</Link>
          <Link href="#contact">Contact</Link>
        </nav>
        <div className="header-actions">
          <Link href="#contact" className="button button-outline header-agent">
            Speak to an Agent
          </Link>
          <Link
            href="#properties"
            className="button button-primary header-find"
          >
            Find Your Land
          </Link>
        </div>
      </div>
    </header>
  );
}
