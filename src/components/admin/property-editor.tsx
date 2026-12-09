"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProperty, type AdminActionState } from "@/app/admin/actions";
import { PropertyImageManager } from "@/components/admin/property-image-manager";
import type { PropertyImage, PropertyRecord } from "@/lib/properties";

const initialState: AdminActionState = {};

type EstateOption = {
  id: string;
  name: string;
  location: string;
  features: string[];
  propertyFeatureOptions: string[];
};

export function PropertyEditor({
  userId,
  property,
  estates,
  images,
  errorMessage,
  warningMessage,
  saved,
}: {
  userId: string;
  property: PropertyRecord | null;
  estates: EstateOption[];
  images: PropertyImage[];
  errorMessage?: string;
  warningMessage?: string;
  saved?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveProperty,
    initialState,
  );
  const [propertyType, setPropertyType] = useState(
    property?.property_type ?? "Residential",
  );
  const [estateId, setEstateId] = useState(property?.estate_id ?? "");
  const [selectedEstateFeatures, setSelectedEstateFeatures] = useState(
    property?.estate_features ?? [],
  );
  const [selectedPropertyFeatures, setSelectedPropertyFeatures] = useState(
    property?.features ?? [],
  );
  const [propertyFeatureText, setPropertyFeatureText] = useState(
    property?.features.join("\n") ?? "",
  );
  const [newPropertyFeature, setNewPropertyFeature] = useState("");
  const selectedEstate = estates.find((estate) => estate.id === estateId);
  const propertyFeatureOptions = [
    ...new Set([
      ...(selectedEstate?.propertyFeatureOptions ?? []),
      ...selectedPropertyFeatures,
    ]),
  ];

  function changeEstate(estateId: string) {
    setEstateId(estateId);
    setSelectedEstateFeatures(
      estates.find((estate) => estate.id === estateId)?.features ?? [],
    );
  }

  function addPropertyFeature() {
    const feature = newPropertyFeature.trim();
    if (
      !feature ||
      selectedPropertyFeatures.length >= 30 ||
      selectedPropertyFeatures.some(
        (existing) => existing.toLowerCase() === feature.toLowerCase(),
      )
    ) {
      return;
    }

    const nextFeatures = [...selectedPropertyFeatures, feature];
    setSelectedPropertyFeatures(nextFeatures);
    setPropertyFeatureText(nextFeatures.join("\n"));
    setNewPropertyFeature("");
  }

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
              value={propertyType}
              onChange={(event) => {
                const nextPropertyType = event.target
                  .value as typeof propertyType;
                setPropertyType(nextPropertyType);
                if (nextPropertyType !== "Residential") {
                  setEstateId("");
                  setSelectedEstateFeatures([]);
                  setPropertyFeatureText(selectedPropertyFeatures.join("\n"));
                }
              }}
            >
              <option>Residential</option>
              <option>Commercial</option>
              <option>Agricultural</option>
            </select>
          </label>
          {propertyType === "Residential" && (
            <label className="admin-field">
              Estate (optional)
              <select
                name="estateId"
                value={estateId}
                onChange={(event) => changeEstate(event.target.value)}
              >
                <option value="">Standalone property</option>
                {estates.map((estate) => (
                  <option value={estate.id} key={estate.id}>
                    {estate.name} — {estate.location}
                  </option>
                ))}
              </select>
              <small>
                Select an estate to choose which of its shared features apply.
              </small>
            </label>
          )}
          {propertyType === "Residential" && selectedEstate && (
            <fieldset className="admin-feature-options admin-field-full">
              <legend>Estate features for this property</legend>
              <small>
                Select the estate features that apply to this property listing.
              </small>
              {selectedEstate.features.length ? (
                <div className="admin-feature-option-list">
                  {selectedEstate.features.map((feature) => (
                    <label className="admin-feature-option" key={feature}>
                      <input
                        type="checkbox"
                        name="estateFeatures"
                        value={feature}
                        checked={selectedEstateFeatures.includes(feature)}
                        onChange={(event) =>
                          setSelectedEstateFeatures((currentFeatures) =>
                            event.target.checked
                              ? [...currentFeatures, feature]
                              : currentFeatures.filter(
                                  (currentFeature) =>
                                    currentFeature !== feature,
                                ),
                          )
                        }
                      />
                      <span>{feature}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p>
                  This estate has no features yet. Add them in{" "}
                  <Link href={`/admin/estates/${selectedEstate.id}/edit`}>
                    estate settings
                  </Link>
                  .
                </p>
              )}
            </fieldset>
          )}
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
          <div className="admin-field admin-field-full">
            {propertyType === "Residential" && selectedEstate ? (
              <fieldset className="admin-feature-options">
                <legend>Property-specific features</legend>
                <small>
                  Select applicable options from this estate or add a new one
                  for this property.
                </small>
                {propertyFeatureOptions.length ? (
                  <div className="admin-feature-option-list">
                    {propertyFeatureOptions.map((feature) => (
                      <label className="admin-feature-option" key={feature}>
                        <input
                          type="checkbox"
                          checked={selectedPropertyFeatures.includes(feature)}
                          disabled={
                            selectedPropertyFeatures.length >= 30 &&
                            !selectedPropertyFeatures.includes(feature)
                          }
                          onChange={(event) => {
                            const nextFeatures = event.target.checked
                              ? [...selectedPropertyFeatures, feature]
                              : selectedPropertyFeatures.filter(
                                  (currentFeature) =>
                                    currentFeature !== feature,
                                );
                            setSelectedPropertyFeatures(nextFeatures);
                            setPropertyFeatureText(nextFeatures.join("\n"));
                          }}
                        />
                        <span>{feature}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p>
                    No property-specific options yet. Add one below and it will
                    be available for other properties in this estate.
                  </p>
                )}
                <div className="admin-feature-list-row">
                  <input
                    aria-label="New property-specific feature"
                    maxLength={120}
                    value={newPropertyFeature}
                    onChange={(event) =>
                      setNewPropertyFeature(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addPropertyFeature();
                      }
                    }}
                    placeholder="e.g. Corner plot"
                  />
                  <button
                    className="admin-button admin-button-secondary"
                    type="button"
                    disabled={selectedPropertyFeatures.length >= 30}
                    onClick={addPropertyFeature}
                  >
                    Add feature
                  </button>
                </div>
                <small>
                  {selectedPropertyFeatures.length} of 30 selected. New features
                  become options for other properties in this estate.
                </small>
              </fieldset>
            ) : (
              <>
                <label htmlFor="property-features">
                  Additional property features
                </label>
                <textarea
                  id="property-features"
                  rows={4}
                  value={propertyFeatureText}
                  onChange={(event) => {
                    const value = event.target.value;
                    setPropertyFeatureText(value);
                    setSelectedPropertyFeatures(
                      value
                        .split(/\r?\n/)
                        .map((feature) => feature.trim())
                        .filter(Boolean),
                    );
                  }}
                  placeholder={
                    "Enter one feature per line\nFenced perimeter\nAccess road"
                  }
                />
                <small>
                  Enter property-specific features, one per line, up to 30.
                </small>
              </>
            )}
          </div>
        </div>
        {selectedPropertyFeatures.map((feature, index) => (
          <input
            type="hidden"
            name="features"
            value={feature}
            key={`${feature}-${index}`}
          />
        ))}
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
