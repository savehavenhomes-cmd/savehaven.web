import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { RequestViewingForm } from "@/components/bookings/request-viewing-form";
import { getPropertyBySlug } from "@/lib/properties";

type Props = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) {
    return { title: "Property not found" };
  }
  return {
    title: property.title,
    description: property.description.slice(0, 160),
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) {
    notFound();
  }

  const price = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(property.price_ngn);

  return (
    <div className="property-detail-page">
      <div className="property-detail-inner">
        <Link href="/" className="property-detail-back">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to properties
        </Link>
        <div className="property-detail-heading">
          <div>
            <p className="property-detail-location">
              <MapPin size={15} aria-hidden="true" />
              {property.location}
            </p>
            <h1>{property.title}</h1>
          </div>
          <p className="property-detail-price">
            <small>Asking price</small>
            {price}
          </p>
        </div>
        <div className="property-detail-facts">
          <span>
            <BadgeCheck size={16} aria-hidden="true" />
            {property.availability === "limited"
              ? "Limited availability"
              : "Available"}
          </span>
          <span>
            <MapPin size={16} aria-hidden="true" />
            {new Intl.NumberFormat("en-NG").format(property.area_sqm)} sqm
          </span>
          <span>
            <ShieldCheck size={16} aria-hidden="true" />
            {property.title_verified
              ? "Title verified"
              : "Title information available"}
          </span>
          <span>{property.property_type}</span>
          {property.estate && <span>Part of {property.estate.name}</span>}
        </div>

        <div className="property-detail-layout">
          <div className="property-detail-main">
            {property.images.length ? (
              <div className="property-detail-gallery">
                {property.images.map((image, index) => (
                  <div
                    className={
                      index === 0
                        ? "property-detail-image is-cover"
                        : "property-detail-image"
                    }
                    key={image.path}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt || `${property.title} photo ${index + 1}`}
                      fill
                      unoptimized
                      sizes="(max-width: 760px) 100vw, 65vw"
                      priority={index === 0}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="property-detail-no-image">
                Images for this property will be added shortly.
              </div>
            )}
            <section className="property-detail-section">
              <h2>About this property</h2>
              <p>
                {property.description ||
                  "Contact our team for further property details."}
              </p>
            </section>
            {property.estate?.description && (
              <section className="property-detail-section">
                <h2>About {property.estate.name}</h2>
                <p>{property.estate.description}</p>
              </section>
            )}
            {property.estate && property.estate_features.length > 0 ? (
              <section className="property-detail-section">
                <h2>{property.estate.name} features</h2>
                <ul className="property-feature-list">
                  {property.estate_features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            {property.features.length > 0 && (
              <section className="property-detail-section">
                <h2>Property features</h2>
                <ul className="property-feature-list">
                  {property.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            )}
            {property.title_type && (
              <section className="property-detail-section">
                <h2>Title information</h2>
                <p>{property.title_type}</p>
                <p className="property-title-disclaimer">
                  Please review the relevant title documents with our team
                  before making a purchase decision.
                </p>
              </section>
            )}
          </div>

          <aside className="property-booking-panel">
            <p className="admin-eyebrow">PLAN A VISIT</p>
            <h2>Request a property inspection</h2>
            <p>
              Share your preferred time and our team will contact you to confirm
              the appointment.
            </p>
            <RequestViewingForm propertyId={property.id} />
          </aside>
        </div>
      </div>
    </div>
  );
}
