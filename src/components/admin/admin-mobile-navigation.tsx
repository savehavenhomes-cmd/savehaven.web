"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function AdminMobileNavigation({
  brand,
  children,
}: {
  brand: ReactNode;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <header className="admin-mobile-header">
        <button
          ref={menuButtonRef}
          type="button"
          className="admin-menu-toggle"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="admin-mobile-sidebar"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
        {brand}
      </header>
      <button
        type="button"
        className={isOpen ? "admin-nav-backdrop is-open" : "admin-nav-backdrop"}
        aria-label="Close navigation"
        tabIndex={isOpen ? 0 : -1}
        onClick={() => setIsOpen(false)}
      />
      <aside
        id="admin-mobile-sidebar"
        className={isOpen ? "admin-sidebar is-open" : "admin-sidebar"}
        aria-label="Administration menu"
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) {
            setIsOpen(false);
          }
        }}
      >
        {brand}
        <button
          type="button"
          className="admin-drawer-close"
          aria-label="Close navigation"
          onClick={() => setIsOpen(false)}
        >
          <X size={20} aria-hidden="true" />
        </button>
        {children}
      </aside>
    </>
  );
}
