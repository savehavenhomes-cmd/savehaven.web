import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { locations } from "@/lib/locations";
import plotAerial from "../../../../assets/plot-aerial.webp";

export const metadata: Metadata = {
  title: "Abuja Land Locations",
  description:
    "Explore land locations across Abuja, from established districts to emerging residential corridors.",
};

export default function LocationsPage() {
  return (
    <>
      <section className="locations-directory-hero">
        <Image
          className="locations-directory-hero-image"
          src={plotAerial}
          alt=""
          fill
          sizes="100vw"
        />
        <div className="section-inner">
          <Link href="/#locations" className="locations-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to locations
          </Link>
          <p className="eyebrow eyebrow-light">Abuja neighbourhood guide</p>
          <h1>Explore land across Abuja.</h1>
          <p>
            Get to know the areas we cover, from established districts to
            emerging communities, and compare the details that matter to you.
          </p>
        </div>
      </section>

      <section
        className="locations-directory-content"
        aria-labelledby="locations-directory-title"
      >
        <div className="section-inner">
          <div className="locations-directory-heading">
            <div>
              <p className="eyebrow eyebrow-maroon">All locations</p>
              <h2 id="locations-directory-title">Find your preferred area</h2>
            </div>
            <Link href="/#properties" className="button button-primary">
              Browse available plots{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="location-directory-grid">
            {locations.map((location) => (
              <article
                className="location-directory-card"
                id={location.slug}
                key={location.slug}
              >
                <div className="location-directory-meta">
                  <span>{location.category}</span>
                  <MapPin size={18} aria-hidden="true" />
                </div>
                <h2>{location.name}</h2>
                <p className="location-directory-summary">
                  {location.summary}
                </p>
                <p className="location-directory-detail">{location.detail}</p>
                <Link
                  href="/#properties"
                  className="location-directory-link"
                >
                  See available land <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
