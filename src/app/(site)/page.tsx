import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  FileCheck2,
  MapPin,
  Users,
} from "lucide-react";
import { connection } from "next/server";
import { StatsBanner } from "@/components/stats-banner";
import { PropertyCard } from "@/components/properties/property-card";
import { landDocuments } from "@/lib/documents";
import { locations } from "@/lib/locations";
import { getPublishedProperties } from "@/lib/properties";
import neighborhoodAerial from "../../../assets/neighborhood-aerial.webp";
import greenEstateAerial from "../../../assets/green-estate-aerial.webp";

const destinationBannerImage = greenEstateAerial;

export const instant = false;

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

export default async function Home() {
  await connection();
  const properties = await getPublishedProperties();

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>
            Find the Perfect Land.
            <br />
            Build Your Future in Abuja.
          </h1>

          <form action="/properties" method="get" className="search-panel">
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
                  <option value="under25m">Under ₦25m</option>
                  <option value="25to100m">₦25m - ₦100m</option>
                  <option value="over100m">Above ₦100m</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="search-field">
              <span>Plot size</span>
              <span className="select-wrap">
                <select name="size" defaultValue="">
                  <option value="">Plot size</option>
                  <option value="under500">Under 500 sqm</option>
                  <option value="500to1000">500 - 1,000 sqm</option>
                  <option value="over1000">Over 1,000 sqm</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="search-field">
              <span>Title</span>
              <span className="select-wrap">
                <select name="title" defaultValue="">
                  <option value="">Any Title</option>
                  <option value="Certificate of Occupancy">
                    Certificate of Occupancy
                  </option>
                  <option value="Right of Occupancy">Right of Occupancy</option>
                  <option value="Deed of Assignment">Deed of Assignment</option>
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
          {properties.length > 0 ? (
            <div className="property-grid">
              {properties.map((property) => (
                <PropertyCard property={property} key={property.id} />
              ))}
            </div>
          ) : (
            <div className="property-empty">
              <h3>New listings are on the way</h3>
              <p>
                Contact our team for help finding a property that fits your
                plans.
              </p>
            </div>
          )}
          {properties.length > 0 && (
            <div className="center-action">
              <Link href="/properties" className="button button-outline">
                <ArrowRight size={14} aria-hidden="true" />
                View All Properties
              </Link>
            </div>
          )}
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
              <h2>Clear Documentation Before You Commit</h2>
              <p>
                Understand the key paperwork involved in a land purchase, from
                title verification to property boundaries.
              </p>
            </div>
          </div>
          <div className="document-grid">
            {landDocuments.slice(0, 3).map(({ title, text }, index) => (
              <article className="document-card" key={title}>
                <div className="document-card-heading">
                  <span className="document-card-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="documents-more">
            <Link href="/documents" className="button button-outline">
              Explore all land documents{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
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
              <p className="eyebrow eyebrow-maroon">Buyer stories</p>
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
