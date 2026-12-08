"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveProperty, type AdminActionState } from "@/app/admin/actions";
import { PropertyImageManager } from "@/components/admin/property-image-manager";
import type { PropertyImage, PropertyRecord } from "@/lib/properties";

const initialState: AdminActionState = {};

export function PropertyEditor({
  userId,
  property,
  images,
  errorMessage,
  warningMessage,
  saved,
}: {
  userId: string;
  property: PropertyRecord | null;
  images: PropertyImage[];
  errorMessage?: string;
  warningMessage?: string;
  saved?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveProperty,
    initialState,
  );

  return (
    <form className="admin-editor-form" action={formAction}>
      <input type="hidden" name="propertyId" value={property?.id ?? ""} />
      {saved && (
        <p className="admin-form-success" role="status">
          Property saved.
        </p>
      )}
      {errorMessage && (
        <p className="admin-form-error" role="alert">
          {errorMessage}
        </p>
      )}
      {warningMessage && (
        <p className="admin-form-error" role="status">
          {warningMessage}
        </p>
      )}
      {state.error && (
        <p className="admin-form-error" role="alert">
          {state.error}
        </p>
      )}

      <section className="admin-form-section">
        <div className="admin-form-section-heading">
          <h2>Property details</h2>
          <p>These details are shown on the public listing once published.</p>
        </div>
        <div className="admin-form-grid">
          <label className="admin-field admin-field-full">
            Listing title
            <input
              name="title"
              required
              minLength={5}
              maxLength={160}
              defaultValue={property?.title ?? ""}
              placeholder="e.g. Premium Residential Plot"
            />
          </label>
          <label className="admin-field">
            Property type
            <select
              name="propertyType"
              defaultValue={property?.property_type ?? "Residential"}
            >
              <option>Residential</option>
              <option>Commercial</option>
              <option>Agricultural</option>
            </select>
          </label>
          <label className="admin-field">
            Location
            <input
              name="location"
              required
              maxLength={180}
              defaultValue={property?.location ?? ""}
              placeholder="e.g. Guzape, Abuja"
            />
          </label>
          <label className="admin-field">
            Plot size (sqm)
            <input
              name="areaSqm"
              type="number"
              min="0.01"
              step="0.01"
              required
              defaultValue={property?.area_sqm ?? ""}
            />
          </label>
          <label className="admin-field">
            Asking price (NGN)
            <input
              name="priceNgn"
              type="number"
              min="0.01"
              step="0.01"
              required
              defaultValue={property?.price_ngn ?? ""}
            />
          </label>
          <label className="admin-field">
            Title type
            <input
              name="titleType"
              maxLength={120}
              defaultValue={property?.title_type ?? ""}
              placeholder="e.g. Certificate of Occupancy"
            />
          </label>
          <label className="admin-field">
            Availability
            <select
              name="availability"
              defaultValue={property?.availability ?? "available"}
            >
              <option value="available">Available</option>
              <option value="limited">Limited</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>
          </label>
          <label className="admin-field admin-field-full">
            Description
            <textarea
              name="description"
              rows={6}
              maxLength={10000}
              defaultValue={property?.description ?? ""}
              placeholder="Describe the property, its location, access, and key details."
            />
          </label>
          <label className="admin-field admin-field-full">
            Property features
            <textarea
              name="features"
              rows={4}
              defaultValue={property?.features.join("\n") ?? ""}
              placeholder={
                "Enter one feature per line\nFenced perimeter\nAccess road"
              }
            />
            <small>Enter one feature per line, up to 30 features.</small>
          </label>
        </div>
        <label className="admin-checkbox-field">
          <input
            type="checkbox"
            name="titleVerified"
            defaultChecked={property?.title_verified ?? false}
          />
          <span>
            <strong>Title documents verified</strong>
            <small>
              Only mark verified after the required review is complete.
            </small>
          </span>
        </label>
      </section>

      <section className="admin-form-section">
        <div className="admin-form-section-heading">
          <h2>Property images</h2>
          <p>Images are private until attached to a published listing.</p>
        </div>
        <PropertyImageManager userId={userId} initialImages={images} />
      </section>

      <div className="admin-editor-actions">
        <Link
          className="admin-button admin-button-secondary"
          href="/admin/properties"
        >
          Cancel
        </Link>
        <button
          className="admin-button admin-button-primary"
          disabled={pending}
        >
          {pending
            ? "Saving..."
            : property?.status === "published"
              ? "Save changes"
              : "Save as draft"}
        </button>
      </div>
    </form>
  );
}
