"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { isValidTimeZone, localDateTimeToIso } from "@/lib/datetime";
import { sendBookingEmail } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";

export type AdminActionState = {
  error?: string;
  notice?: string;
};

const imageSchema = z
  .array(
    z.object({
      path: z.string().min(1).max(500),
      alt: z.string().trim().max(250),
    }),
  )
  .max(12);

const propertySchema = z.object({
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().max(10000),
  propertyType: z.enum(["Residential", "Commercial", "Agricultural"]),
  estateId: z.union([z.literal(""), z.string().uuid()]),
  estateFeatures: z
    .array(z.string().trim().min(1).max(120))
    .max(30)
    .refine(
      (features) => new Set(features).size === features.length,
      "Estate features can only be selected once.",
    ),
  location: z.string().trim().min(2).max(180),
  areaSqm: z.coerce.number().positive().max(100000000),
  priceNgn: z.coerce.number().positive().max(1000000000000),
  titleType: z.string().trim().max(120),
  titleVerified: z.boolean(),
  availability: z.enum(["available", "limited", "reserved", "sold"]),
  features: z.array(z.string().trim().min(1).max(120)).max(30),
});

const estateSchema = z.object({
  estateId: z.union([z.literal(""), z.string().uuid()]),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(10000),
  location: z.string().trim().min(2).max(180),
  features: z
    .array(z.string().trim().min(1).max(120))
    .max(30)
    .refine(
      (features) =>
        new Set(features.map((feature) => feature.toLowerCase())).size ===
        features.length,
      "Estate features must be unique.",
    ),
});

const bookingSchema = z.object({
  bookingId: z.string().uuid(),
  status: z.enum([
    "requested",
    "confirmed",
    "reschedule_requested",
    "completed",
    "cancelled",
    "no_show",
  ]),
  agentId: z.union([z.literal(""), z.string().uuid()]),
  appointmentLocal: z.string().min(1),
  timeZone: z.string().min(1).max(80),
  adminNotes: z.string().trim().max(4000),
});

const bookingTransitions: Record<string, string[]> = {
  requested: ["confirmed", "reschedule_requested", "cancelled"],
  confirmed: ["reschedule_requested", "completed", "cancelled", "no_show"],
  reschedule_requested: ["confirmed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};
const activeBookingStatuses = [
  "requested",
  "confirmed",
  "reschedule_requested",
];

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function signInAdmin(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const credentials = z
    .object({
      email: z.string().trim().email(),
      password: z.string().min(1),
    })
    .safeParse({
      email: formString(formData, "email"),
      password: formString(formData, "password"),
    });

  if (!credentials.success) {
    return { error: "Enter a valid email address and password." };
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword(
    credentials.data,
  );

  if (signInError) {
    return { error: "The email or password is incorrect." };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await supabase.auth.signOut();
    return { error: "Your session could not be verified. Please try again." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    await supabase.auth.signOut();
    console.error("Unable to verify admin role", profileError.message);
    return { error: "Administrator access could not be verified." };
  }

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "This account does not have administrator access." };
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Could not sign out: ${error.message}`);
  }
  redirect("/admin/login");
}

export async function saveProperty(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = propertySchema.safeParse({
    title: formString(formData, "title"),
    description: formString(formData, "description"),
    propertyType: formString(formData, "propertyType"),
    estateId: formString(formData, "estateId"),
    estateFeatures: formData.getAll("estateFeatures"),
    location: formString(formData, "location"),
    areaSqm: formString(formData, "areaSqm"),
    priceNgn: formString(formData, "priceNgn"),
    titleType: formString(formData, "titleType"),
    titleVerified: formData.get("titleVerified") === "on",
    availability: formString(formData, "availability"),
    features: formData.getAll("features"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the property details.",
    };
  }
  if (parsed.data.estateId && parsed.data.propertyType !== "Residential") {
    return { error: "Only residential properties can belong to an estate." };
  }

  let images: z.infer<typeof imageSchema>;
  try {
    images = imageSchema.parse(
      JSON.parse(formString(formData, "imagePaths") || "[]"),
    );
  } catch {
    return {
      error:
        "The property images could not be read. Please refresh and try again.",
    };
  }

  const propertyId = formString(formData, "propertyId");
  const { supabase, user } = await requireAdmin();
  let previousImages: { storage_path: string }[] = [];

  if (propertyId) {
    const { data, error } = await supabase
      .from("property_images")
      .select("storage_path")
      .eq("property_id", propertyId);
    if (error) {
      return {
        error: `Could not load the current property images: ${error.message}`,
      };
    }
    previousImages = data ?? [];
  }

  const existingImagePaths = new Set(
    previousImages.map(({ storage_path }) => storage_path),
  );
  if (
    images.some(
      ({ path }) =>
        !path.startsWith(`${user.id}/`) && !existingImagePaths.has(path),
    )
  ) {
    return {
      error:
        "One or more images do not belong to this property or your account.",
    };
  }

  if (images.length) {
    const { data: signedImages, error: signingError } = await supabase.storage
      .from("property-images")
      .createSignedUrls(
        images.map(({ path }) => path),
        60 * 60,
      );
    if (
      signingError ||
      signedImages?.length !== images.length ||
      signedImages.some(({ signedUrl }) => !signedUrl)
    ) {
      return {
        error:
          "One or more property images are no longer available. Upload them again.",
      };
    }

    const { data: linkedImages, error: linkedImagesError } = await supabase
      .from("property_images")
      .select("storage_path, property_id")
      .in(
        "storage_path",
        images.map(({ path }) => path),
      );
    if (linkedImagesError) {
      return {
        error: `Could not verify property images: ${linkedImagesError.message}`,
      };
    }
    if (linkedImages?.some((image) => image.property_id !== propertyId)) {
      return { error: "An image is already attached to another property." };
    }
  }

  const values = {
    title: parsed.data.title,
    description: parsed.data.description,
    property_type: parsed.data.propertyType,
    location: parsed.data.location,
    area_sqm: parsed.data.areaSqm,
    price_ngn: parsed.data.priceNgn,
    title_type: parsed.data.titleType,
    title_verified: parsed.data.titleVerified,
    availability: parsed.data.availability,
    features: parsed.data.features,
    estate_id: parsed.data.estateId || null,
    estate_features: parsed.data.estateFeatures,
    updated_by: user.id,
  };

  if (parsed.data.estateId) {
    const { data: estate, error: estateError } = await supabase
      .from("estates")
      .select("id, features")
      .eq("id", parsed.data.estateId)
      .maybeSingle();
    if (estateError) {
      return {
        error: `Could not verify the selected estate: ${estateError.message}`,
      };
    }
    if (!estate) {
      return {
        error: "The selected estate no longer exists. Refresh and try again.",
      };
    }
    if (
      parsed.data.estateFeatures.some(
        (feature) => !estate.features.includes(feature),
      )
    ) {
      return {
        error:
          "One or more selected estate features have changed. Refresh and select them again.",
      };
    }
  } else if (parsed.data.estateFeatures.length) {
    return {
      error: "Estate features can only be selected for a linked property.",
    };
  }

  let savedProperty: { id: string; slug: string } | null = null;
  if (propertyId) {
    const { data, error } = await supabase
      .from("properties")
      .update(values)
      .eq("id", propertyId)
      .select("id, slug")
      .maybeSingle();

    if (error) {
      return { error: `Could not save this property: ${error.message}` };
    }
    if (!data) {
      return {
        error:
          "This property no longer exists. Refresh the page and try again.",
      };
    }
    savedProperty = data;
  } else {
    const slug = `${slugify(parsed.data.title) || "property"}-${crypto.randomUUID().slice(0, 8)}`;
    const { data, error } = await supabase
      .from("properties")
      .insert({
        ...values,
        slug,
        status: "draft",
        created_by: user.id,
      })
      .select("id, slug")
      .single();

    if (error) {
      return { error: `Could not create this property: ${error.message}` };
    }
    savedProperty = data;
  }

  if (images.length) {
    const { error: imageSaveError } = await supabase
      .from("property_images")
      .upsert(
        images.map((image, sortOrder) => ({
          property_id: savedProperty.id,
          storage_path: image.path,
          alt_text: image.alt,
          sort_order: sortOrder,
        })),
        { onConflict: "storage_path" },
      );

    if (imageSaveError) {
      console.error("Could not save property images", imageSaveError.message);
      redirect(`/admin/properties/${savedProperty.id}/edit?error=images`);
    }
  }

  const nextPaths = new Set(images.map(({ path }) => path));
  const removedPaths = (previousImages ?? [])
    .map(({ storage_path }) => storage_path)
    .filter((path) => !nextPaths.has(path));

  let imageCleanupWarning = false;
  if (removedPaths.length) {
    const { error: removeRowsError } = await supabase
      .from("property_images")
      .delete()
      .eq("property_id", savedProperty.id)
      .in("storage_path", removedPaths);

    if (removeRowsError) {
      console.error(
        "Could not remove property image records",
        removeRowsError.message,
      );
      redirect(`/admin/properties/${savedProperty.id}/edit?error=images`);
    }

    const { error: removeFilesError } = await supabase.storage
      .from("property-images")
      .remove(removedPaths);
    if (removeFilesError) {
      console.error(
        "Could not remove unused property images",
        removeFilesError.message,
      );
      imageCleanupWarning = true;
    }
  }

  revalidatePath("/");
  revalidatePath(`/properties/${savedProperty.slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/properties");
  redirect(
    `/admin/properties/${savedProperty.id}/edit?saved=1${imageCleanupWarning ? "&warning=image-cleanup" : ""}`,
  );
}

export async function saveEstate(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = estateSchema.safeParse({
    estateId: formString(formData, "estateId"),
    name: formString(formData, "name"),
    description: formString(formData, "description"),
    location: formString(formData, "location"),
    features: formData.getAll("features"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the estate details.",
    };
  }

  const { supabase, user } = await requireAdmin();
  const values = {
    name: parsed.data.name,
    description: parsed.data.description,
    location: parsed.data.location,
    features: parsed.data.features,
    updated_by: user.id,
  };
  let estateId = parsed.data.estateId;

  if (estateId) {
    const { data, error } = await supabase
      .from("estates")
      .update(values)
      .eq("id", estateId)
      .select("id")
      .maybeSingle();
    if (error) {
      return { error: `Could not save this estate: ${error.message}` };
    }
    if (!data) {
      return { error: "This estate no longer exists. Refresh and try again." };
    }
  } else {
    const { data, error } = await supabase
      .from("estates")
      .insert({ ...values, created_by: user.id })
      .select("id")
      .single();
    if (error) {
      return { error: `Could not create this estate: ${error.message}` };
    }
    estateId = data.id;
  }

  const { data: linkedProperties, error: linkedPropertiesError } =
    await supabase.from("properties").select("slug").eq("estate_id", estateId);
  if (linkedPropertiesError) {
    return {
      error: `Estate saved, but linked listings could not be refreshed: ${linkedPropertiesError.message}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/admin/estates");
  revalidatePath("/admin/properties");
  for (const property of linkedProperties ?? []) {
    revalidatePath(`/properties/${property.slug}`);
  }
  redirect(`/admin/estates/${estateId}/edit?saved=1`);
}

export async function changePropertyStatus(formData: FormData) {
  const parsed = z
    .object({
      propertyId: z.string().uuid(),
      status: z.enum(["draft", "published", "archived"]),
    })
    .safeParse({
      propertyId: formString(formData, "propertyId"),
      status: formString(formData, "status"),
    });

  if (!parsed.success) {
    throw new Error("Invalid property status request.");
  }

  const { supabase, user } = await requireAdmin();
  if (parsed.data.status === "published") {
    const { data: property, error: propertyError } = await supabase
      .from("properties")
      .select("title, description, location, area_sqm, price_ngn")
      .eq("id", parsed.data.propertyId)
      .maybeSingle();

    if (propertyError) {
      throw new Error(
        `Could not verify property details: ${propertyError.message}`,
      );
    }
    if (
      !property ||
      property.title.trim().length < 5 ||
      property.description.trim().length < 20 ||
      !property.location.trim() ||
      property.area_sqm <= 0 ||
      property.price_ngn <= 0
    ) {
      redirect(
        `/admin/properties/${parsed.data.propertyId}/edit?error=incomplete`,
      );
    }
  }

  const { data: updatedProperty, error } = await supabase
    .from("properties")
    .update({ status: parsed.data.status, updated_by: user.id })
    .eq("id", parsed.data.propertyId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Could not update property status: ${error.message}`);
  }
  if (!updatedProperty) {
    throw new Error("The property no longer exists.");
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/properties");
  redirect("/admin/properties");
}

export async function requestPropertyViewing(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = z
    .object({
      propertyId: z.string().uuid(),
      customerName: z.string().trim().min(2).max(120),
      customerEmail: z.string().trim().email().max(254),
      customerPhone: z.string().trim().min(7).max(40),
      appointmentLocal: z.string().min(1),
      timezone: z
        .string()
        .min(1)
        .max(80)
        .refine(isValidTimeZone, "Choose a valid time zone."),
      note: z.string().trim().max(2000),
    })
    .safeParse({
      propertyId: formString(formData, "propertyId"),
      customerName: formString(formData, "customerName"),
      customerEmail: formString(formData, "customerEmail"),
      customerPhone: formString(formData, "customerPhone"),
      appointmentLocal: formString(formData, "appointmentLocal"),
      timezone: formString(formData, "timezone"),
      note: formString(formData, "note"),
    });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check your booking details.",
    };
  }
  const appointmentAt = localDateTimeToIso(
    parsed.data.appointmentLocal,
    parsed.data.timezone,
  );
  if (!appointmentAt) {
    return { error: "Choose a valid time in your selected time zone." };
  }
  if (new Date(appointmentAt).getTime() <= Date.now()) {
    return { error: "Choose an appointment time in the future." };
  }

  const supabase = await createClient();
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("id")
    .eq("id", parsed.data.propertyId)
    .eq("status", "published")
    .in("availability", ["available", "limited"])
    .maybeSingle();

  if (propertyError) {
    console.error(
      "Could not verify property for booking request",
      propertyError.message,
    );
    return { error: "We could not verify this property. Please try again." };
  }
  if (!property) {
    return { error: "This property is no longer available for inspection." };
  }

  const { error } = await supabase.from("bookings").insert({
    property_id: property.id,
    customer_name: parsed.data.customerName,
    customer_email: parsed.data.customerEmail.toLowerCase(),
    customer_phone: parsed.data.customerPhone,
    appointment_at: appointmentAt,
    customer_timezone: parsed.data.timezone,
    customer_note: parsed.data.note,
  });

  if (error) {
    console.error("Could not create property viewing request", error.message);
    if (error.code === "P0001") {
      return {
        error:
          "Too many inspection requests were sent from this email. Please try again later.",
      };
    }
    return {
      error: "Your request could not be saved. Please try again shortly.",
    };
  }

  return {
    notice:
      "Your inspection request has been received. Our team will be in touch to confirm the appointment.",
  };
}

export async function saveBookingChanges(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = bookingSchema.safeParse({
    bookingId: formString(formData, "bookingId"),
    status: formString(formData, "status"),
    agentId: formString(formData, "agentId"),
    appointmentLocal: formString(formData, "appointmentLocal"),
    timeZone: formString(formData, "timeZone"),
    adminNotes: formString(formData, "adminNotes"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the booking details.",
    };
  }

  const { supabase } = await requireAdmin();
  const { data: existing, error: bookingError } = await supabase
    .from("bookings")
    .select(
      "id, status, agent_id, appointment_at, customer_email, customer_name, properties(title)",
    )
    .eq("id", parsed.data.bookingId)
    .maybeSingle();

  if (bookingError) {
    return { error: `Could not load this booking: ${bookingError.message}` };
  }
  if (!existing) {
    return { error: "This booking no longer exists." };
  }

  if (!isValidTimeZone(parsed.data.timeZone)) {
    return {
      error:
        "This booking has an invalid time zone. Review the booking before editing.",
    };
  }
  const submittedAppointmentAt = localDateTimeToIso(
    parsed.data.appointmentLocal,
    parsed.data.timeZone,
  );
  if (!submittedAppointmentAt) {
    return {
      error: "Choose a valid appointment time in the selected time zone.",
    };
  }
  const appointmentChanged =
    Math.floor(new Date(submittedAppointmentAt).getTime() / 60_000) !==
    Math.floor(new Date(existing.appointment_at).getTime() / 60_000);
  const appointmentAt = appointmentChanged
    ? submittedAppointmentAt
    : existing.appointment_at;
  if (
    activeBookingStatuses.includes(parsed.data.status) &&
    new Date(appointmentAt).getTime() <= Date.now()
  ) {
    return {
      error:
        "Active bookings need a future appointment time. Reschedule it or mark the booking as completed, cancelled, or no-show.",
    };
  }

  if (
    existing.status !== parsed.data.status &&
    !bookingTransitions[existing.status]?.includes(parsed.data.status)
  ) {
    return {
      error: `A booking cannot move from ${existing.status.replaceAll("_", " ")} to ${parsed.data.status.replaceAll("_", " ")}.`,
    };
  }

  const agentId = parsed.data.agentId || null;
  let agentEmail: string | null = null;
  let previousAgentEmail: string | null = null;
  if (existing.agent_id && existing.agent_id !== agentId) {
    const { data: previousAgent, error: previousAgentError } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", existing.agent_id)
      .maybeSingle();
    if (previousAgentError) {
      return {
        error: `Could not verify the previous agent: ${previousAgentError.message}`,
      };
    }
    previousAgentEmail = previousAgent?.email ?? null;
  }

  if (agentId) {
    const { data: agent, error: agentError } = await supabase
      .from("profiles")
      .select("email, role")
      .eq("id", agentId)
      .maybeSingle();
    if (agentError) {
      return {
        error: `Could not verify the selected agent: ${agentError.message}`,
      };
    }
    if (agent?.role !== "agent") {
      return { error: "Choose an active agent account." };
    }
    agentEmail = agent.email;

    if (activeBookingStatuses.includes(parsed.data.status)) {
      const appointmentTime = new Date(appointmentAt).getTime();
      const buffer = 59 * 60 * 1000;
      const { data: conflicts, error: conflictError } = await supabase
        .from("bookings")
        .select("id")
        .eq("agent_id", agentId)
        .neq("id", existing.id)
        .gte("appointment_at", new Date(appointmentTime - buffer).toISOString())
        .lte("appointment_at", new Date(appointmentTime + buffer).toISOString())
        .not("status", "in", "(cancelled,completed,no_show)")
        .limit(1);

      if (conflictError) {
        return {
          error: `Could not check the agent's schedule: ${conflictError.message}`,
        };
      }
      if (conflicts?.length) {
        return {
          error:
            "This agent already has an appointment within one hour of this time.",
        };
      }
    }
  }

  const { data: updatedBooking, error: updateError } = await supabase
    .from("bookings")
    .update({
      status: parsed.data.status,
      agent_id: agentId,
      appointment_at: appointmentAt,
      customer_timezone: parsed.data.timeZone,
      admin_notes: parsed.data.adminNotes,
    })
    .eq("id", existing.id)
    .select("id")
    .maybeSingle();

  if (updateError) {
    return { error: `Could not update this booking: ${updateError.message}` };
  }
  if (!updatedBooking) {
    return {
      error:
        "This booking changed or was removed before it could be saved. Refresh and retry.",
    };
  }

  const property = Array.isArray(existing.properties)
    ? existing.properties[0]
    : existing.properties;
  const appointment = new Intl.DateTimeFormat("en-NG", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: parsed.data.timeZone,
  }).format(new Date(appointmentAt));
  const subject = `Update to your property inspection`;
  const message = [
    `Hello ${existing.customer_name},`,
    "",
    `Your inspection request for ${property?.title ?? "a property"} has been updated.`,
    `Status: ${parsed.data.status.replaceAll("_", " ")}`,
    `Appointment: ${appointment} (${parsed.data.timeZone})`,
    "",
    "Please contact Save Haven Homes if you need help.",
  ].join("\n");
  const notificationResults: (string | null)[] = [];

  if (
    existing.status !== parsed.data.status ||
    existing.agent_id !== agentId ||
    appointmentChanged
  ) {
    notificationResults.push(
      await sendBookingEmail({
        to: existing.customer_email,
        subject,
        text: message,
      }),
    );
    if (agentEmail) {
      notificationResults.push(
        await sendBookingEmail({
          to: agentEmail,
          subject: `Booking update: ${property?.title ?? "property inspection"}`,
          text: `An inspection booking has been updated.\nProperty: ${property?.title ?? "a property"}\nCustomer: ${existing.customer_name}\nStatus: ${parsed.data.status.replaceAll("_", " ")}\nAppointment: ${appointment} (${parsed.data.timeZone})\nBooking reference: ${existing.id}`,
        }),
      );
    }
    if (previousAgentEmail) {
      notificationResults.push(
        await sendBookingEmail({
          to: previousAgentEmail,
          subject: `Agent assignment changed: ${property?.title ?? "property inspection"}`,
          text: `You are no longer assigned to the inspection for ${property?.title ?? "a property"}.\nBooking reference: ${existing.id}`,
        }),
      );
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${existing.id}`);

  const warning = notificationResults.find((result) => result !== null);
  return {
    notice: warning
      ? `Booking updated. ${warning}`
      : "Booking updated successfully.",
  };
}
