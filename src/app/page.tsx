import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  FileCheck2,
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

const generatedImage = (prompt: string) =>
  `https://coresg-normal.trae.ai/api/ide/v1/tool_text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=landscape_4_3`;

const properties = [
  {
    title: "Premium Residential Land",
    location: "Guzape, Abuja",
    type: "Residential",
    status: "Verified",
    area: "500 sqm",
    price: "₦85,000,000",
    image: generatedImage(
      "Photorealistic aerial view of a premium residential land estate in Guzape Abuja Nigeria, red earth roads, green vegetation, elegant low-rise homes in the distance, bright natural light, real estate photography, no text",
    ),
  },
  {
    title: "Corner-Piece Diplomatic Plot",
    location: "Maitama, Abuja",
    type: "Residential",
    status: "Verified",
    area: "1,000 sqm",
    price: "₦380,000,000",
    image: generatedImage(
      "Photorealistic wide corner plot in Maitama Abuja Nigeria, quiet paved estate road, landscaped greenery, luxury modern homes in the distance, sunny afternoon, real estate photography, no text",
    ),
  },
  {
    title: "Serviced Gated Estate Plot",
    location: "Katampe, Abuja",
    type: "Residential",
    status: "Verified",
    area: "600 sqm",
    price: "₦62,000,000",
    image: generatedImage(
      "Photorealistic Abuja gated residential estate with a serviced empty plot, landscaped entrance, paved roads and lush tropical plants, clear morning light, real estate photography, no text",
    ),
  },
  {
    title: "Commercial Mixed-Use Parcel",
    location: "Jabi, Abuja",
    type: "Commercial",
    status: "Verified",
    area: "1,200 sqm",
    price: "₦210,000,000",
    image: generatedImage(
      "Photorealistic commercial development plot in Jabi Abuja Nigeria, urban avenue, modern office buildings in the distance, red earth and tropical trees, real estate photography, no text",
    ),
  },
  {
    title: "Airport Corridor Plot",
    location: "Lugbe, Abuja",
    type: "Residential",
    status: "Limited",
    area: "450 sqm",
    price: "₦18,500,000",
    image: generatedImage(
      "Photorealistic residential land near Abuja airport corridor, neat plotted estate, red laterite roads, green scrub and distant homes, warm daylight, real estate photography, no text",
    ),
  },
  {
    title: "Agricultural & Investment Land",
    location: "Kuje, Abuja",
    type: "Agricultural",
    status: "Limited",
    area: "2,000 sqm",
    price: "₦24,000,000",
    image: generatedImage(
      "Photorealistic fertile agricultural investment land near Kuje Abuja Nigeria, rolling green field, a few mature trees and a reddish access road, wide view, real estate photography, no text",
    ),
  },
];

const locations = [
  ["Maitama", "Diplomatic district with premium residential opportunities."],
  ["Asokoro", "Prestigious Abuja address for refined living."],
  ["Guzape", "Elevated plots with excellent city views."],
  ["Katampe", "Rapidly developing estate with strong growth potential."],
  ["Jabi", "Commercial and residential energy beside the lake."],
  ["Gwarinpa", "A thriving neighbourhood with room to grow."],
  ["Life Camp", "A well-connected community with growing demand."],
  ["Lokogoma", "Accessible residential land for every stage of life."],
  ["Kuje", "Emerging investment land with long-term potential."],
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

const benefits = [
  {
    title: "Carefully Selected Land",
    text: "Every plot is reviewed for access, location, and title documentation before it reaches you.",
    icon: MapPin,
  },
  {
    title: "Transparent Property History",
    text: "Know the ownership story, title status, and purchase details before you make a decision.",
    icon: ShieldCheck,
  },
  {
    title: "Clear Documentation",
    text: "Understand the paperwork and get guided through each step of the buying process.",
    icon: FileCheck2,
  },
  {
    title: "Guided Site Inspections",
    text: "See the land for yourself with a local expert who can answer your questions on site.",
    icon: Users,
  },
  {
    title: "End-to-End Buying Guidance",
    text: "Get personal support from your first enquiry through allocation and handover.",
    icon: Check,
  },
  {
    title: "Strategic Abuja Locations",
    text: "Explore established neighbourhoods and emerging corridors with room to grow.",
    icon: Sparkles,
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
          <p className="hero-copy">
            Discover verified plots in Abuja&apos;s most sought-after
            neighbourhoods, with a team beside you at every step.
          </p>

          <form action="#properties" className="search-panel">
            <label className="search-field search-location">
              <span>Location or keyword</span>
              <span className="input-wrap">
                <MapPin size={16} aria-hidden="true" />
                <input
                  type="search"
                  name="location"
                  placeholder="Search Maitama, Guzape, Katampe..."
                />
              </span>
            </label>
            <label className="search-field">
              <span>Category</span>
              <span className="select-wrap">
                <select name="category" defaultValue="">
                  <option value="">All Categories</option>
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
                  <option value="">Any Plot Size</option>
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
              <Search size={15} aria-hidden="true" />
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

      <section className="stats-banner" aria-label="Company statistics">
        <div className="stats-inner">
          {[
            { value: "₦200M+", label: "LAND VALUE MANAGED" },
            { value: "2,500+", label: "PLOTS LISTED" },
            { value: "18+", label: "YEARS ESTABLISHED" },
            { value: "1,200+", label: "HAPPY CLIENTS" },
          ].map((stat) => (
            <div className="stat-item" key={stat.label}>
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-listings" id="properties">
        <div className="section-inner">
          <div className="section-heading">
            <div>
              <h2>Explore Available Lands</h2>
              <p>
                Discover carefully selected land opportunities across
                Abuja&apos;s prime and emerging locations.
              </p>
            </div>
            <Link className="text-link heading-link" href="#contact">
              Need help choosing? <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="listing-filters">
            <label>
              <span>Location</span>
              <select
                defaultValue="All locations"
                aria-label="Filter by location"
              >
                <option>All locations</option>
                <option>Maitama</option>
                <option>Guzape</option>
                <option>Katampe</option>
                <option>Jabi</option>
              </select>
            </label>
            <label>
              <span>Property type</span>
              <select
                defaultValue="All property types"
                aria-label="Filter by property type"
              >
                <option>All property types</option>
                <option>Residential</option>
                <option>Commercial</option>
                <option>Agricultural</option>
              </select>
            </label>
            <label>
              <span>Budget</span>
              <select defaultValue="Any budget" aria-label="Filter by budget">
                <option>Any budget</option>
                <option>Under ₦25m</option>
                <option>₦25m - ₦100m</option>
                <option>Above ₦100m</option>
              </select>
            </label>
            <label>
              <span>Title type</span>
              <select
                defaultValue="Any title"
                aria-label="Filter by title type"
              >
                <option>Any title</option>
                <option>C of O</option>
                <option>R of O</option>
                <option>Deed of Assignment</option>
              </select>
            </label>
          </div>
          <div className="listing-toolbar">
            <span>Showing 6 sample plots</span>
            <label>
              Sort:
              <select
                aria-label="Sort properties"
                defaultValue="Featured first"
              >
                <option>Featured first</option>
                <option>Price: low to high</option>
                <option>Price: high to low</option>
              </select>
            </label>
          </div>
          <div className="property-grid">
            {properties.map((property) => (
              <article className="property-card" key={property.title}>
                <div
                  className="property-image"
                  role="img"
                  aria-label={`${property.title} in ${property.location}`}
                  style={{ backgroundImage: `url("${property.image}")` }}
                >
                  <span className="property-type">{property.type}</span>
                  <span
                    className={`property-status${property.status === "Limited" ? "status-limited" : ""}`}
                  >
                    <BadgeCheck size={12} aria-hidden="true" />
                    {property.status}
                  </span>
                </div>
                <div className="property-details">
                  <p className="property-location">
                    <MapPin size={12} aria-hidden="true" />
                    {property.location}
                  </p>
                  <h3>{property.title}</h3>
                  <div className="property-meta">
                    <span>
                      <small>Plot size</small>
                      {property.area}
                    </span>
                    <span>
                      <small>Documentation</small>
                      Title verified
                    </span>
                  </div>
                  <p className="property-price">{property.price}</p>
                  <Link
                    href="#contact"
                    className="button button-primary property-button"
                  >
                    View Property Details{" "}
                    <ArrowRight size={13} aria-hidden="true" />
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

      <section className="section section-locations" id="locations">
        <div className="section-inner">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-maroon">
                Abuja properties &amp; communities
              </p>
              <h2>Explore Land Across Abuja</h2>
              <p>
                Select a district or growth corridor below to find available
                plots by neighbourhood.
              </p>
            </div>
            <Link className="text-link heading-link" href="#contact">
              Explore Abuja <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="location-chips">
            {[
              "City Centre",
              "Prime Districts",
              "Growth Corridors",
              "All Locations",
            ].map((item, index) => (
              <Link
                className={index === 0 ? "chip-active" : ""}
                href="#locations"
                key={item}
              >
                {item}
              </Link>
            ))}
          </div>
          <div className="location-grid">
            {locations.map(([name, description], index) => (
              <Link className="location-card" href="#properties" key={name}>
                <div className="location-card-top">
                  <h3>{name}</h3>
                  <span>{index < 3 ? "Prime Area" : "Growing Area"}</span>
                </div>
                <p>{description}</p>
                <span className="location-link">
                  Explore Properties <ArrowRight size={13} aria-hidden="true" />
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
                In Abuja real estate, title documents protect every buyer. Get
                clarity on what you&apos;re reviewing before making a
                commitment.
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
            We help you understand the paperwork before you make a decision.
          </p>
        </div>
      </section>

      <section className="section section-why" id="why-land">
        <div className="section-inner why-inner">
          <div className="why-copy">
            <p className="eyebrow eyebrow-light">Why buy land with us?</p>
            <h2>
              More Than Land.
              <br />A Foundation
              <br />
              for Your Future.
            </h2>
            <p>
              Land is one of the most enduring investments you can make.
              We&apos;re here to make the journey clear, considered, and secure,
              from the first conversation to the day you take ownership.
            </p>
            <Link href="#contact" className="button button-light">
              Speak with an Adviser <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="benefit-grid">
            {benefits.map(({ title, text, icon: Icon }) => (
              <article className="benefit-card" key={title}>
                <Icon size={18} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-community" id="about">
        <div className="section-inner community-inner">
          <div
            className="community-image"
            role="img"
            aria-label="Aerial view of a growing Abuja residential community"
            style={{
              backgroundImage: `url("${generatedImage(
                "Photorealistic aerial view of a planned Abuja Nigeria residential community, leafy green neighbourhood, red earth construction roads, modern homes, distant Abuja hills, warm morning sunlight, premium real estate editorial photography, no text",
              )}")`,
            }}
          />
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

      <section className="section section-testimonials">
        <div className="section-inner">
          <div className="section-heading testimonial-heading">
            <div>
              <p className="eyebrow eyebrow-maroon">
                Stories from our community
              </p>
              <h2>Trusted by Local &amp; Diaspora Land Buyers</h2>
            </div>
            <p>Real estate, real relationships, lasting peace of mind.</p>
          </div>
          <div className="testimonial-grid">
            <figure className="testimonial-card">
              <blockquote>
                &ldquo;Buying land back home from overseas felt overwhelming.
                The team guided me through the title documents and kept me
                updated at every step. I finally feel settled about the
                investment.&rdquo;
              </blockquote>
              <figcaption>
                <span className="avatar">AO</span>
                <span>
                  <strong>Amaka Okafor</strong>
                  <small>Verified buyer · Residential plot, Guzape</small>
                </span>
              </figcaption>
            </figure>
            <figure className="testimonial-card">
              <blockquote>
                &ldquo;They took the time to explain the different title
                documents and made sure I understood every part of the
                transaction. It was a straightforward and reassuring
                experience.&rdquo;
              </blockquote>
              <figcaption>
                <span className="avatar">EB</span>
                <span>
                  <strong>Engr. Ibrahim Danjuma</strong>
                  <small>Verified buyer · Residential plot, Katampe</small>
                </span>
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
