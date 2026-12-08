import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import plotAerial from "../../../assets/plot-aerial.webp";
import type { PublishedProperty } from "@/lib/properties";

export function PropertyCard({ property }: { property: PublishedProperty }) {
  return (
    <article className="property-card">
      <div className="property-image">
        <Image
          className="property-image-asset"
          src={property.images[0]?.url ?? plotAerial}
          alt={
            property.images[0]?.alt ??
            `Property listing in ${property.location}`
          }
          fill
          unoptimized
          sizes="(max-width: 420px) calc(100vw - 28px), (max-width: 700px) 50vw, (max-width: 1000px) 50vw, 590px"
        />
        <span className="property-type">{property.property_type}</span>
        <span
          className={`property-status${property.availability === "limited" ? "status-limited" : ""}`}
        >
          <BadgeCheck size={12} aria-hidden="true" />
          {property.availability === "limited" ? "Limited" : "Available"}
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
            <span>
              {new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: "NGN",
                maximumFractionDigits: 0,
              }).format(property.price_ngn)}
            </span>
          </p>
        </div>
        <div className="property-meta">
          <span className="property-meta-item">
            <MapPin size={14} aria-hidden="true" />
            {new Intl.NumberFormat("en-NG").format(property.area_sqm)} sqm
          </span>
          <span className="property-meta-item">
            <ShieldCheck size={14} aria-hidden="true" />
            {property.title_verified
              ? "Title verified"
              : "Title details available"}
          </span>
        </div>
        <Link href={`/properties/${property.slug}`} className="property-link">
          View property details <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
