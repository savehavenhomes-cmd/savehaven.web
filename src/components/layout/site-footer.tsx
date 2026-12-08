import Link from "next/link";
import Image from "next/image";
import footerLogo from "../../../assets/footerlogo.png";

export function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" aria-label="Save Haven Homes home">
              <Image
                src={footerLogo}
                alt="Save Haven Homes"
                className="footer-logo"
              />
            </Link>
            <p>
              Dedicated to making land ownership safe, transparent, and
              rewarding for every Nigerian.
            </p>
          </div>
          <FooterLinks
            title="Quick Links"
            links={[
              ["Explore Lands", "/#properties"],
              ["Our Locations", "/#locations"],
              ["Buying Journey", "/#buying-process"],
              ["Contact", "/#contact"],
            ]}
          />
          <FooterLinks
            title="Helpful Information"
            links={[
              ["Buying Process", "/#buying-process"],
              ["Required Documents", "/documents"],
              ["FAQs", "/#documents"],
              ["Speak to an Agent", "/#contact"],
              ["Admin Login", "/admin/login"],
            ]}
          />
          <FooterLinks
            title="Land For Sale"
            links={[
              ["Residential Plots", "/#properties"],
              ["Commercial Land", "/#properties"],
              ["Agricultural Land", "/#properties"],
              ["Investment Land", "/#properties"],
            ]}
          />
        </div>
        <div className="footer-bottom">
          <span>© 2026 Save Haven Homes. All rights reserved.</span>
          <div>
            <Link href="/#contact">Privacy Policy</Link>
            <Link href="/#contact">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: [string, string][];
}) {
  return (
    <nav className="footer-links" aria-label={title}>
      <h2>{title}</h2>
      {links.map(([label, href]) => (
        <Link key={label} href={href}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
