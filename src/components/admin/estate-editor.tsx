"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveEstate, type AdminActionState } from "@/app/admin/actions";

const initialState: AdminActionState = {};

export function EstateEditor({
  estate,
  saved = false,
}: {
  estate: {
    id: string;
    name: string;
    description: string;
    location: string;
    features: string[];
  } | null;
  saved?: boolean;
}) {
  const [state, formAction, pending] = useActionState(saveEstate, initialState);
  const [features, setFeatures] = useState(estate?.features ?? []);
  const [newFeature, setNewFeature] = useState("");

  function addFeature() {
    const feature = newFeature.trim();
    if (
      !feature ||
      features.length >= 30 ||
      features.some(
        (existing) => existing.toLowerCase() === feature.toLowerCase(),
      )
    ) {
      return;
    }
    setFeatures([...features, feature]);
    setNewFeature("");
  }

  return (
    <form className="admin-editor-form" action={formAction}>
      <input type="hidden" name="estateId" value={estate?.id ?? ""} />
      {saved && (
        <p className="admin-form-success" role="status">
          Estate saved. Linked property listings now use its shared features.
        </p>
      )}
      {state.error && (
        <p className="admin-form-error" role="alert">
          {state.error}
        </p>
      )}
      <section className="admin-form-section">
        <div className="admin-form-section-heading">
          <h2>Estate details</h2>
          <p>
            Add shared information and features for residential properties in
            this estate.
          </p>
        </div>
        <div className="admin-form-grid">
          <label className="admin-field admin-field-full">
            Estate name
            <input
              name="name"
              required
              minLength={2}
              maxLength={120}
              defaultValue={estate?.name ?? ""}
              placeholder="e.g. Greenfield Estate"
            />
          </label>
          <label className="admin-field admin-field-full">
            Location
            <input
              name="location"
              required
              minLength={2}
              maxLength={180}
              defaultValue={estate?.location ?? ""}
              placeholder="e.g. Guzape, Abuja"
            />
          </label>
          <label className="admin-field admin-field-full">
            Description
            <textarea
              name="description"
              rows={5}
              maxLength={10000}
              defaultValue={estate?.description ?? ""}
              placeholder="Describe the estate and its setting."
            />
          </label>
          <div className="admin-field admin-field-full">
            <span>Shared estate features</span>
            <div className="admin-feature-list">
              {features.map((feature, index) => (
                <div
                  className="admin-feature-list-row"
                  key={`${feature}-${index}`}
                >
                  <input
                    name="features"
                    aria-label={`Estate feature ${index + 1}`}
                    maxLength={120}
                    value={feature}
                    onChange={(event) =>
                      setFeatures(
                        features.map((currentFeature, currentIndex) =>
                          currentIndex === index
                            ? event.target.value
                            : currentFeature,
                        ),
                      )
                    }
                  />
                  <button
                    className="admin-text-button danger"
                    type="button"
                    onClick={() =>
                      setFeatures(
                        features.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="admin-feature-list-row">
                <input
                  aria-label="New estate feature"
                  maxLength={120}
                  value={newFeature}
                  onChange={(event) => setNewFeature(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addFeature();
                    }
                  }}
                  placeholder="e.g. Gated access"
                />
                <button
                  className="admin-button admin-button-secondary"
                  type="button"
                  disabled={features.length >= 30}
                  onClick={addFeature}
                >
                  Add feature
                </button>
              </div>
            </div>
            <small>
              Add up to 30 features. They will be available to select on linked
              residential properties.
            </small>
          </div>
        </div>
      </section>
      <div className="admin-editor-actions">
        <Link
          className="admin-button admin-button-secondary"
          href="/admin/estates"
        >
          Cancel
        </Link>
        <button
          className="admin-button admin-button-primary"
          disabled={pending}
        >
          {pending ? "Saving..." : "Save estate"}
        </button>
      </div>
    </form>
  );
}
