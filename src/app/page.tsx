import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  FileCheck2,
  FileText,
  MapPin,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { StatsBanner } from "@/components/stats-banner";
import { locations } from "@/lib/locations";
import plotAerial from "../../assets/plot-aerial.webp";
import farmAerial from "../../assets/farm-aerial.webp";
import neighborhoodAerial from "../../assets/neighborhood-aerial.webp";
import greenEstateAerial from "../../assets/green-estate-aerial.webp";

const destinationBannerImage = greenEstateAerial;

const properties = [
  {
    title: "Premium Residential Land",
    location: "Guzape, Abuja",
    type: "Residential",
    status: "Verified",
    area: "500 sqm",
    price: "₦85,000,000",
    image: plotAerial,
    imageAlt: "Illustrative aerial view of subdivided land and access roads",
  },
  {
    title: "Corner-Piece Diplomatic Plot",
    location: "Maitama, Abuja",
    type: "Residential",
    status: "Verified",
    area: "1,000 sqm",
    price: "₦380,000,000",
    image: neighborhoodAerial,
    imageAlt: "Illustrative aerial view of a tree-lined residential area",
  },
  {
    title: "Serviced Gated Estate Plot",
    location: "Katampe, Abuja",
    type: "Residential",
    status: "Verified",
    area: "600 sqm",
    price: "₦62,000,000",
    image: greenEstateAerial,
    imageAlt: "Illustrative aerial view of a green estate and open land",
  },
  {
    title: "Commercial Mixed-Use Parcel",
    location: "Jabi, Abuja",
    type: "Commercial",
    status: "Verified",
    area: "1,200 sqm",
    price: "₦210,000,000",
    image: neighborhoodAerial,
    imageAlt: "Illustrative aerial view of homes, roads, and mature trees",
  },
  {
    title: "Airport Corridor Plot",
    location: "Lugbe, Abuja",
    type: "Residential",
    status: "Limited",
    area: "450 sqm",
    price: "₦18,500,000",
    image: plotAerial,
    imageAlt: "Illustrative aerial view of land plots and access roads",
  },
  {
    title: "Agricultural & Investment Land",
    location: "Kuje, Abuja",
    type: "Agricultural",
    status: "Limited",
    area: "2,000 sqm",
    price: "₦24,000,000",
    image: farmAerial,
    imageAlt: "Illustrative aerial view of cultivated fields and farm plots",
  },
];

const documents: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: "Certificate of Occupancy (C of O)",
    text: "Primary title issued by the FCT Ministry of Lands confirming recognized land ownership.",
    icon: FileCheck2,
  },
  {
    title: "Right of Occupancy (R of O)",
    text: "Official grant of the right to occupy and develop land for a specific purpose.",
    icon: FileText,
  },
  {
    title: "Deed of Assignment",
    text: "Legally recognized document transferring ownership from the seller to the purchaser.",
    icon: FileCheck2,
  },
  {
    title: "Registered Survey Plan",
    text: "Accurate site coordinates and boundaries that confirm the precise plot dimensions.",
    icon: FileText,
  },
  {
    title: "Allocation Letter",
    text: "Official plot allocation issued by the estate or developer, where applicable.",
    icon: FileCheck2,
  },
  {
    title: "Power of Attorney",
    text: "Formal authorization for a trusted representative to act on a property transaction.",
    icon: FileText,
  },
];

const buyingSteps = [
  {
    title: "Tell us what you need",
    text: "Share your preferred location, budget, and plans for the land.",
    icon: Users,
  },
  {
    title: "Explore verified plots",
    text: "Compare carefully selected plots by location, access, title status, and purchase details.",
    icon: MapPin,
  },
  {
    title: "Inspect and review",
    text: "Arrange a guided site inspection and review the title documents with our team.",
    icon: FileCheck2,
  },
  {
    title: "Secure your purchase",
    text: "We support you from paperwork and payment through allocation and handover.",
    icon: Check,
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>
            Find the Perfect Land.
            <br />
            Build Your Future in Abuja.
          </h1>

          <form action="#properties" className="search-panel">
            <label className="search-field search-location">
              <span>Location or keyword</span>
              <span className="input-wrap">
                <MapPin size={16} aria-hidden="true" />
                <input
                  type="search"
                  name="location"
                  placeholder="Search by location"
                />
              </span>
            </label>
            <label className="search-field">
              <span>Category</span>
              <span className="select-wrap">
                <select name="category" defaultValue="">
                  <option value="">Category</option>
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Agricultural</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="search-field">
              <span>Any budget</span>
              <span className="select-wrap">
                <select name="budget" defaultValue="">
                  <option value="">Any Budget</option>
                  <option>Under ₦25m</option>
                  <option>₦25m - ₦100m</option>
                  <option>Above ₦100m</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="search-field">
              <span>Plot size</span>
              <span className="select-wrap">
                <select name="size" defaultValue="">
                  <option value="">Plot size</option>
                  <option>Under 500 sqm</option>
                  <option>500 - 1,000 sqm</option>
                  <option>Over 1,000 sqm</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="search-field">
              <span>Title</span>
              <span className="select-wrap">
                <select name="title" defaultValue="">
                  <option value="">Any Title</option>
                  <option>C of O</option>
                  <option>R of O</option>
                  <option>Deed of Assignment</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <button
              type="submit"
              className="button button-primary search-button"
            >
              Search Lands
            </button>
            <div className="popular-searches">
              <span>Popular locations</span>
              {["Maitama", "Guzape", "Katampe", "Jabi", "Kuje"].map(
                (location) => (
                  <Link key={location} href="#locations">
                    {location}
                  </Link>
                ),
              )}
            </div>
          </form>
        </div>
      </section>

      <StatsBanner />

      <section className="section section-listings" id="properties">
        <div className="section-inner">
          <div className="section-heading">
            <div>
              <h2>Explore Available Lands</h2>
              <p>
                Every plot is reviewed for location, access, and title
                documentation, with clear details to help you compare
                opportunities across Abuja.
              </p>
            </div>
            <Link className="text-link heading-link" href="#contact">
              Need help choosing? <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="property-grid">
            {properties.map((property) => (
              <article className="property-card" key={property.title}>
                <div className="property-image">
                  <Image
                    className="property-image-asset"
                    src={property.image}
                    alt={property.imageAlt}
                    fill
                    sizes="(max-width: 420px) calc(100vw - 28px), (max-width: 700px) 50vw, (max-width: 1000px) 50vw, 590px"
                  />
                  <span className="property-type">{property.type}</span>
                  <span
                    className={`property-status${property.status === "Limited" ? " status-limited" : ""}`}
                  >
                    <BadgeCheck size={12} aria-hidden="true" />
                    {property.status}
                  </span>
                </div>
                <div className="property-details">
                  <div className="property-heading-row">
                    <div className="property-title-block">
                      <p className="property-location">
                        <MapPin size={13} aria-hidden="true" />
                        {property.location}
                      </p>
                      <h3>{property.title}</h3>
                    </div>
                    <p className="property-price">
                      <small>Asking price</small>
                      <span>{property.price}</span>
                    </p>
                  </div>
                  <div className="property-meta">
                    <span className="property-meta-item">
                      <MapPin size={14} aria-hidden="true" />
                      {property.area}
                    </span>
                    <span className="property-meta-item">
                      <ShieldCheck size={14} aria-hidden="true" />
                      Title verified
                    </span>
                  </div>
                  <Link
                    href="#contact"
                    className="property-link"
                  >
                    Ask about this plot <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="center-action">
            <Link href="#contact" className="button button-outline">
              <ArrowRight size={14} aria-hidden="true" />
              View All Properties
            </Link>
          </div>
        </div>
      </section>

      <section
        className="section section-destination"
        aria-labelledby="destination-title"
      >
        <div className="section-inner">
          <div className="destination-banner">
            <Image
              className="destination-banner-image"
              src={destinationBannerImage}
              alt=""
              fill
              sizes="(max-width: 700px) calc(100vw - 36px), (max-width: 1268px) calc(100vw - 48px), 1220px"
            />
            <div className="destination-copy">
              <p className="eyebrow eyebrow-light">Not sure where to start?</p>
              <h2 id="destination-title">Find your place in Abuja.</h2>
              <p>
                Explore established districts and emerging corridors to find
                land that fits your plans.
              </p>
              <Link href="#locations" className="button button-light">
                Explore Abuja locations{" "}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-locations" id="locations">
        <div className="section-inner">
          <div className="section-heading">
            <div>
              <h2>Explore Land Across Abuja</h2>
              <p>
                Get to know three of Abuja&apos;s most sought-after areas, then
                explore all the locations we cover.
              </p>
            </div>
            <Link className="button button-outline" href="/locations">
              All locations <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="location-grid">
            {locations.slice(0, 3).map((location) => (
              <Link
                className="location-card"
                href={`/locations#${location.slug}`}
                key={location.slug}
              >
                <div className="location-card-top">
                  <h3>{location.name}</h3>
                  <span>{location.category}</span>
                </div>
                <p>{location.summary}</p>
                <p className="location-card-detail">{location.detail}</p>
                <span className="location-link">
                  More about {location.name}{" "}
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-documents" id="documents">
        <div className="section-inner">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-maroon">Know what you are buying</p>
              <h2>Clear Documentation Before You Commit</h2>
              <p>
                Land titles can be complex. We explain each document so you can
                review title status, ownership history, and purchase details
                before deciding.
              </p>
            </div>
          </div>
          <div className="document-grid">
            {documents.map(({ title, text, icon: Icon }, index) => (
              <article className="document-card" key={title}>
                <div className="document-card-heading">
                  <span>Document {String(index + 1).padStart(2, "0")}</span>
                  <Icon size={17} aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <p className="document-note">
            <ShieldCheck size={15} aria-hidden="true" />
            Ask us to walk through the title documents and ownership history
            with you.
          </p>
        </div>
      </section>

      <section className="section section-community" id="about">
        <div className="section-inner community-inner">
          <div className="community-image">
            <Image
              className="community-image-asset"
              src={neighborhoodAerial}
              alt="Illustrative aerial view of homes, streets, and green space"
              fill
              sizes="(max-width: 700px) calc(100vw - 36px), 50vw"
            />
          </div>
          <div className="community-copy">
            <p className="eyebrow eyebrow-maroon">
              Land, location &amp; opportunity
            </p>
            <h2>Invest in Abuja&apos;s Growing Communities</h2>
            <p>
              As Abuja&apos;s road network and residential estates expand beyond
              the city centre, well-located land in corridors such as Katampe
              Extension, Lugbe, Kuje, and Jabi offers long-term utility for
              residential development, land banking, and commercial projects.
            </p>
            <ul>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>
                  <strong>Established Districts:</strong> Maitama, Asokoro, and
                  Wuse for immediate residential use.
                </span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>
                  <strong>Emerging Corridors:</strong> Lugbe, Katampe, and Life
                  Camp with active infrastructure and demand.
                </span>
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                <span>
                  <strong>Growth Corridors:</strong> Kuje and Lokogoma offer
                  accessible entry points.
                </span>
              </li>
            </ul>
            <Link href="#properties" className="button button-primary">
              Browse Investment Plots{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section
        className="section section-journey"
        id="buying-process"
        aria-labelledby="journey-title"
      >
        <div className="section-inner">
          <div className="journey-heading">
            <p className="eyebrow eyebrow-light">Your buying journey</p>
            <h2 id="journey-title">A clearer path to owning land.</h2>
            <p>
              From your first enquiry to handover, our team helps you move
              forward with confidence.
            </p>
          </div>
          <ol className="journey-grid">
            {buyingSteps.map(({ title, text, icon: Icon }, index) => (
              <li className="journey-card" key={title}>
                <span className="journey-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Icon size={24} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="journey-action">
            <p>Have questions about buying land in Abuja?</p>
            <Link href="#contact" className="button button-light">
              Talk to our team <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section
        className="section section-testimonials"
        aria-labelledby="testimonials-title"
      >
        <div className="section-inner">
          <div className="section-heading testimonial-heading">
            <div>
              <p className="eyebrow eyebrow-maroon">
                Buyer stories
              </p>
              <h2 id="testimonials-title">
                Trusted by local and diaspora land buyers.
              </h2>
              <p>
                Clear guidance and a more confident journey to land ownership.
              </p>
            </div>
          </div>
          <div className="testimonial-grid">
            <figure className="testimonial-card">
              <span className="testimonial-quote-mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                &ldquo;Buying land back home from overseas felt overwhelming.
                The team guided me through the title documents and kept me
                updated at every step. I finally feel settled about the
                investment.&rdquo;
              </blockquote>
              <figcaption>
                <span className="avatar" aria-hidden="true">
                  AO
                </span>
                <span>
                  <strong>Amaka Okafor</strong>
                  <small>Verified buyer · Residential plot, Guzape</small>
                </span>
                <BadgeCheck size={18} aria-hidden="true" />
              </figcaption>
            </figure>
            <figure className="testimonial-card">
              <span className="testimonial-quote-mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                &ldquo;They took the time to explain the different title
                documents and made sure I understood every part of the
                transaction. It was a straightforward and reassuring
                experience.&rdquo;
              </blockquote>
              <figcaption>
                <span className="avatar" aria-hidden="true">
                  EB
                </span>
                <span>
                  <strong>Engr. Ibrahim Danjuma</strong>
                  <small>Verified buyer · Residential plot, Katampe</small>
                </span>
                <BadgeCheck size={18} aria-hidden="true" />
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section section-cta">
        <div className="section-inner">
          <p className="eyebrow eyebrow-maroon">
            Your next chapter starts here
          </p>
          <h2>
            Your Next Investment
            <br />
            Starts With the Right Plot.
          </h2>
          <p>
            Let us help you find the right land in Abuja. Explore available
            opportunities or speak directly with our real estate team.
          </p>
          <div className="cta-actions">
            <Link href="#properties" className="button button-primary">
              Explore Available Lands{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="#contact" className="button button-outline">
              Speak to an Agent
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
