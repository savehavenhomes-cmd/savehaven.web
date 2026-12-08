"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { PropertyImage } from "@/lib/properties";

type ManagedImage = PropertyImage;

export function PropertyImageManager({
  userId,
  initialImages,
}: {
  userId: string;
  initialImages: ManagedImage[];
}) {
  const [images, setImages] = useState(initialImages);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");

    if (images.length + files.length > 12) {
      setError("A property can have up to 12 images.");
      return;
    }

    const selectedFiles = Array.from(files);
    const invalidFile = selectedFiles.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 8 * 1024 * 1024,
    );
    if (invalidFile) {
      setError("Use JPEG, PNG, or WebP images no larger than 8 MB each.");
      return;
    }

    setUploading(true);
    let supabase: ReturnType<typeof createClient> | null = null;
    const uploadedPaths: string[] = [];
    try {
      supabase = createClient();
      const uploaded: ManagedImage[] = [];

      for (const file of selectedFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) {
          throw new Error(
            `Could not upload ${file.name}: ${uploadError.message}`,
          );
        }
        uploadedPaths.push(path);

        const { data, error: signingError } = await supabase.storage
          .from("property-images")
          .createSignedUrl(path, 60 * 60);
        if (signingError || !data?.signedUrl) {
          throw new Error(`Could not preview ${file.name}.`);
        }
        uploaded.push({
          path,
          alt: file.name.replace(/\.[^.]+$/, ""),
          url: data.signedUrl,
        });
      }

      setImages((current) => [...current, ...uploaded]);
    } catch (uploadError) {
      if (supabase && uploadedPaths.length) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from("property-images")
            .remove(uploadedPaths);
          if (cleanupError) {
            console.error(
              "Could not clean up incomplete property image upload",
              cleanupError.message,
            );
          }
        } catch (cleanupError) {
          console.error(
            "Could not clean up incomplete property image upload",
            cleanupError instanceof Error
              ? cleanupError.message
              : "Cleanup failed",
          );
        }
      }
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The images could not be uploaded.",
      );
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    const destination = index + direction;
    if (destination < 0 || destination >= images.length) return;
    setImages((current) => {
      const reordered = [...current];
      [reordered[index], reordered[destination]] = [
        reordered[destination],
        reordered[index],
      ];
      return reordered;
    });
  }

  return (
    <div className="admin-image-manager">
      <input
        type="hidden"
        name="imagePaths"
        value={JSON.stringify(images.map(({ path, alt }) => ({ path, alt })))}
      />
      <div className="admin-image-toolbar">
        <div>
          <strong>Listing photos</strong>
          <p>
            First image is used as the cover. Add up to 12 JPEG, PNG, or WebP
            images.
          </p>
        </div>
        <button
          className="admin-button admin-button-secondary"
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={uploading || images.length >= 12}
        >
          <ImagePlus size={16} aria-hidden="true" />
          {uploading ? "Uploading..." : "Upload images"}
        </button>
        <input
          ref={fileInput}
          className="sr-only"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => void uploadFiles(event.currentTarget.files)}
        />
      </div>
      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}
      {images.length ? (
        <ol className="admin-image-list">
          {images.map((image, index) => (
            <li className="admin-image-item" key={image.path}>
              <div className="admin-image-preview">
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  unoptimized
                  sizes="100px"
                />
              </div>
              <label className="admin-image-alt">
                Image description
                <input
                  value={image.alt}
                  maxLength={250}
                  onChange={(event) =>
                    setImages((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, alt: event.currentTarget.value }
                          : item,
                      ),
                    )
                  }
                />
              </label>
              <span className="admin-image-position">
                {index === 0 ? "Cover image" : `Image ${index + 1}`}
              </span>
              <div className="admin-image-actions">
                <button
                  type="button"
                  aria-label="Move image up"
                  disabled={index === 0}
                  onClick={() => moveImage(index, -1)}
                >
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Move image down"
                  disabled={index === images.length - 1}
                  onClick={() => moveImage(index, 1)}
                >
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="danger"
                  aria-label="Remove image"
                  onClick={() =>
                    setImages((current) =>
                      current.filter((item) => item.path !== image.path),
                    )
                  }
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="admin-image-empty">No photos added yet.</p>
      )}
    </div>
  );
}
