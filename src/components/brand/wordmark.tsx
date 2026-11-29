import Link from "next/link";

export function Wordmark() {
  return (
    <Link
      href="/"
      className="font-display text-brand-navy text-lg leading-tight font-semibold"
      aria-label="Save Haven Homes home"
    >
      Save Haven
      <span className="text-brand-maroon block text-sm tracking-[0.18em]">
        HOMES
      </span>
    </Link>
  );
}
