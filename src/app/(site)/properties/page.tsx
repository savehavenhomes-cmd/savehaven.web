import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { PropertyCard } from "@/components/properties/property-card";
import {
  getPublishedProperties,
  type PropertySearchFilters,
} from "@/lib/properties";

export const metadata: Metadata = {
  title: "Available Properties",
  description:
    "Browse available land listings and request a guided inspection.",
};

export const instant = false;

type SearchParams = Promise<{
  location?: string;
  category?: string;
  budget?: string;
  size?: string;
  title?: string;
}>;

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const filters: PropertySearchFilters = {
    location: params.location,
    category: params.category,
    budget: params.budget,
    size: params.size,
    title: params.title,
  };
  const properties = await getPublishedProperties({ limit: 48, filters });
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="properties-directory">
      <div className="properties-directory-inner">
        <Link className="property-detail-back" href="/">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Link>
        <div className="properties-directory-heading">
          <div>
            <p className="admin-eyebrow">SAVE HAVEN HOMES</p>
            <h1>Explore available properties</h1>
            <p>
              Compare published listings and request an inspection when you find
              the right fit.
            </p>
          </div>
        </div>
        <form className="properties-search-form" method="get">
          <label>
            <span>Location or keyword</span>
            <input
              name="location"
              type="search"
              defaultValue={params.location}
              placeholder="e.g. Guzape, Abuja"
            />
          </label>
          <label>
            <span>Category</span>
            <select name="category" defaultValue={params.category ?? ""}>
              <option value="">All categories</option>
              <option>Residential</option>
              <option>Commercial</option>
              <option>Agricultural</option>
            </select>
          </label>
          <label>
            <span>Budget</span>
            <select name="budget" defaultValue={params.budget ?? ""}>
              <option value="">Any budget</option>
              <option value="under25m">Under ₦25m</option>
              <option value="25to100m">₦25m - ₦100m</option>
              <option value="over100m">Above ₦100m</option>
            </select>
          </label>
          <label>
            <span>Plot size</span>
            <select name="size" defaultValue={params.size ?? ""}>
              <option value="">Any size</option>
              <option value="under500">Under 500 sqm</option>
              <option value="500to1000">500 - 1,000 sqm</option>
              <option value="over1000">Over 1,000 sqm</option>
            </select>
          </label>
          <label>
            <span>Title type</span>
            <select name="title" defaultValue={params.title ?? ""}>
              <option value="">Any title type</option>
              <option value="Certificate of Occupancy">
                Certificate of Occupancy
              </option>
              <option value="Right of Occupancy">Right of Occupancy</option>
              <option value="Deed of Assignment">Deed of Assignment</option>
            </select>
          </label>
          <button className="admin-button admin-button-primary">
            <Search size={15} aria-hidden="true" />
            Search properties
          </button>
        </form>

        <div className="properties-results-heading">
          <h2>{hasFilters ? "Search results" : "All available properties"}</h2>
          <span>
            {properties.length}{" "}
            {properties.length === 1 ? "property" : "properties"}
          </span>
        </div>
        {properties.length ? (
          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard property={property} key={property.id} />
            ))}
          </div>
        ) : (
          <div className="property-empty">
            <h3>No matching properties</h3>
            <p>Try adjusting your filters or contact our team for help.</p>
            {hasFilters && (
              <Link className="admin-inline-link" href="/properties">
                Clear filters
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
