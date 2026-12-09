import "server-only";

import { createClient } from "@/lib/supabase/server";

export type PropertyImage = {
  path: string;
  alt: string;
  url: string;
};

export type EstateSummary = {
  name: string;
  description: string;
  location: string;
  features: string[];
};

export type PropertyRecord = {
  id: string;
  slug: string;
  title: string;
  description: string;
  property_type: "Residential" | "Commercial" | "Agricultural";
  estate_id: string | null;
  estate_features: string[];
  location: string;
  area_sqm: number;
  price_ngn: number;
  title_type: string;
  title_verified: boolean;
  features: string[];
  status: "draft" | "published" | "archived";
  availability: "available" | "limited" | "reserved" | "sold";
  updated_at: string;
  property_images: {
    storage_path: string;
    alt_text: string;
    sort_order: number;
  }[];
};

export type PublishedProperty = PropertyRecord & {
  estate: EstateSummary | null;
  images: PropertyImage[];
};

type PropertyWithEstateRelation = PropertyRecord & {
  estate: EstateSummary | EstateSummary[] | null;
};

function normalizeEstate(
  estate: PropertyWithEstateRelation["estate"],
): EstateSummary | null {
  return Array.isArray(estate) ? (estate[0] ?? null) : estate;
}

export type PropertySearchFilters = {
  location?: string;
  category?: string;
  budget?: string;
  size?: string;
  title?: string;
};

export type AdminEstateOption = {
  id: string;
  name: string;
  location: string;
  features: string[];
  propertyFeatureOptions: string[];
};

export async function getAdminEstateOptions(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<AdminEstateOption[]> {
  const [{ data: estates, error: estateError }, { data: properties, error }] =
    await Promise.all([
      supabase
        .from("estates")
        .select("id, name, location, features")
        .order("name", { ascending: true }),
      supabase
        .from("properties")
        .select("estate_id, features, status")
        .not("estate_id", "is", null)
        .neq("status", "archived"),
    ]);

  if (estateError) {
    throw new Error(`Could not load estates: ${estateError.message}`);
  }
  if (error) {
    throw new Error(
      `Could not load estate property features: ${error.message}`,
    );
  }

  const featuresByEstate = new Map<string, Set<string>>();
  for (const property of properties ?? []) {
    if (!property.estate_id) {
      continue;
    }
    const features =
      featuresByEstate.get(property.estate_id) ?? new Set<string>();
    for (const feature of property.features) {
      features.add(feature);
    }
    featuresByEstate.set(property.estate_id, features);
  }

  return (estates ?? []).map((estate) => ({
    ...estate,
    propertyFeatureOptions: [
      ...(featuresByEstate.get(estate.id) ?? new Set<string>()),
    ],
  }));
}

export async function signPropertyImages(
  supabase: Awaited<ReturnType<typeof createClient>>,
  images: PropertyRecord["property_images"],
  expiresInSeconds = 15 * 60,
): Promise<PropertyImage[]> {
  const sortedImages = [...images].sort(
    (first, second) => first.sort_order - second.sort_order,
  );
  if (!sortedImages.length) {
    return [];
  }

  const { data, error } = await supabase.storage
    .from("property-images")
    .createSignedUrls(
      sortedImages.map(({ storage_path }) => storage_path),
      expiresInSeconds,
    );

  if (error) {
    throw new Error(`Could not load property images: ${error.message}`);
  }

  const signedUrls = new Map(
    (data ?? []).map(({ path, signedUrl }) => [path, signedUrl]),
  );
  return sortedImages.map(({ storage_path, alt_text }) => {
    const url = signedUrls.get(storage_path);
    if (!url) {
      throw new Error(`Could not create an image URL for ${storage_path}.`);
    }
    return { path: storage_path, alt: alt_text, url };
  });
}

export async function getPublishedProperties({
  limit = 6,
  filters = {},
}: {
  limit?: number;
  filters?: PropertySearchFilters;
} = {}): Promise<PublishedProperty[]> {
  const supabase = await createClient();
  let query = supabase
    .from("properties")
    .select(
      "id, slug, title, description, property_type, estate_id, estate_features, location, area_sqm, price_ngn, title_type, title_verified, features, status, availability, updated_at, estate:estates(name, description, location, features), property_images(storage_path, alt_text, sort_order)",
    )
    .eq("status", "published")
    .in("availability", ["available", "limited"])
    .order("updated_at", { ascending: false })
    .limit(limit);

  const location = filters.location
    ?.trim()
    .replace(/[%_*]/g, " ")
    .slice(0, 100);
  if (location) {
    query = query.ilike("location", `%${location}%`);
  }
  if (
    ["Residential", "Commercial", "Agricultural"].includes(
      filters.category ?? "",
    )
  ) {
    query = query.eq("property_type", filters.category);
  }
  if (filters.budget === "under25m") {
    query = query.lt("price_ngn", 25_000_000);
  } else if (filters.budget === "25to100m") {
    query = query.gte("price_ngn", 25_000_000).lte("price_ngn", 100_000_000);
  } else if (filters.budget === "over100m") {
    query = query.gt("price_ngn", 100_000_000);
  }
  if (filters.size === "under500") {
    query = query.lt("area_sqm", 500);
  } else if (filters.size === "500to1000") {
    query = query.gte("area_sqm", 500).lte("area_sqm", 1000);
  } else if (filters.size === "over1000") {
    query = query.gt("area_sqm", 1000);
  }
  const title = filters.title?.trim().replace(/[%_*]/g, " ").slice(0, 80);
  if (title) {
    query = query.ilike("title_type", `%${title}%`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Could not load published properties: ${error.message}`);
  }

  const properties = (data ?? []) as PropertyWithEstateRelation[];
  return Promise.all(
    properties.map(async (property) => {
      const estate = normalizeEstate(property.estate);
      return {
        ...property,
        estate,
        estate_features: estate
          ? property.estate_features.filter((feature) =>
              estate.features.includes(feature),
            )
          : [],
        images: await signPropertyImages(
          supabase,
          property.property_images ?? [],
        ),
      };
    }),
  );
}

export async function getPropertyBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .select(
      "id, slug, title, description, property_type, estate_id, estate_features, location, area_sqm, price_ngn, title_type, title_verified, features, status, availability, updated_at, estate:estates(name, description, location, features), property_images(storage_path, alt_text, sort_order)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .in("availability", ["available", "limited"])
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load this property: ${error.message}`);
  }
  if (!data) {
    return null;
  }

  const property = data as PropertyWithEstateRelation;
  const estate = normalizeEstate(property.estate);
  return {
    ...property,
    estate,
    estate_features: estate
      ? property.estate_features.filter((feature) =>
          estate.features.includes(feature),
        )
      : [],
    images: await signPropertyImages(supabase, property.property_images ?? []),
  };
}
