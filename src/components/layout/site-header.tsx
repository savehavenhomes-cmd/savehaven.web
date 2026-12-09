"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";

export function SiteHeader({
  transparentOnTop = false,
}: {
  transparentOnTop?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`site-header ${
        transparentOnTop && !scrolled ? "is-transparent" : "is-scrolled"
      }`}
    >
      <div className="header-inner">
        <Wordmark />
        <nav className="header-nav" aria-label="Main navigation">
          <Link href="/#about">About Us</Link>
        </nav>
        <div className="header-actions">
          <Link href="/#contact" className="button button-light header-agent">
            Speak to an Agent
          </Link>
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <nav
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        <Link href="/#locations" onClick={() => setMenuOpen(false)}>
          Locations
        </Link>
        <Link href="/#about" onClick={() => setMenuOpen(false)}>
          About Us
        </Link>
        <Link href="/#contact" onClick={() => setMenuOpen(false)}>
          Contact
        </Link>
        <Link
          href="/#contact"
          className="button button-primary"
          onClick={() => setMenuOpen(false)}
        >
          Speak to an Agent
        </Link>
      </nav>
    </header>
  );
}

export function RouteAwareSiteHeader() {
  const pathname = usePathname();

  return <SiteHeader transparentOnTop={pathname === "/"} />;
}
