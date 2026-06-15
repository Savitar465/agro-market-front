"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { uploadProductImage } from "@/lib/services/uploads-http";

type ImageUploaderProps = {
  /** Current list of image URLs. The first one is used as the cover image. */
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
};

/**
 * Uploads one or more images to MinIO (via the backend) and keeps an ordered
 * list of their public URLs. The first image acts as the product cover.
 */
export default function ImageUploader({
  value,
  onChange,
  max = 6,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);

    try {
      const remaining = max - value.length;
      const selected = Array.from(files).slice(0, Math.max(0, remaining));
      const uploaded = await Promise.all(
        selected.map((file) => uploadProductImage(file)),
      );
      onChange([...value, ...uploaded.map((u) => u.url)]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo subir la imagen",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const makeCover = (index: number) => {
    if (index === 0) return;
    const next = [...value];
    const [picked] = next.splice(index, 1);
    onChange([picked, ...next]);
  };

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        {value.map((url, index) => (
          <div
            key={url}
            style={{
              position: "relative",
              width: 96,
              height: 96,
              overflow: "hidden",
              borderRadius: 12,
              border: "1px solid var(--border)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Imagen del producto ${index + 1}`}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {index === 0 && (
              <span
                style={{
                  position: "absolute",
                  left: 6,
                  top: 6,
                  borderRadius: 6,
                  background: "var(--primary)",
                  color: "var(--primary-ink)",
                  padding: "2px 7px",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                Portada
              </span>
            )}
            {index !== 0 && (
              <button
                type="button"
                onClick={() => makeCover(index)}
                style={{
                  position: "absolute",
                  left: 6,
                  bottom: 6,
                  borderRadius: 6,
                  border: "none",
                  background: "oklch(100% 0 0 / .85)",
                  color: "var(--ink)",
                  padding: "2px 7px",
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Hacer portada
              </button>
            )}
            <button
              type="button"
              onClick={() => removeAt(index)}
              aria-label="Quitar imagen"
              style={{
                position: "absolute",
                right: 6,
                top: 6,
                width: 22,
                height: 22,
                display: "grid",
                placeItems: "center",
                borderRadius: 999,
                border: "none",
                background: "oklch(100% 0 0 / .85)",
                color: "var(--muted)",
                cursor: "pointer",
              }}
            >
              <Icon name="x" size={14} />
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              void handleFiles(e.dataTransfer.files);
            }}
            disabled={uploading}
            style={{
              width: 96,
              height: 96,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              borderRadius: 12,
              border: `2px dashed ${dragOver ? "var(--primary)" : "var(--border)"}`,
              background: dragOver ? "var(--primary-soft)" : "transparent",
              color: dragOver ? "var(--primary)" : "var(--muted)",
              cursor: uploading ? "default" : "pointer",
              opacity: uploading ? 0.5 : 1,
              transition: "border-color .15s, color .15s, background .15s",
            }}
          >
            <Icon name="box" size={22} />
            <span style={{ fontSize: 11.5 }}>
              {uploading ? "Subiendo…" : "Añadir imagen"}
            </span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && (
        <p style={{ margin: "8px 0 0", fontSize: 13, color: "var(--danger)" }}>
          {error}
        </p>
      )}
      <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--muted)" }}>
        Hasta {max} imágenes (JPG, PNG, WEBP, GIF). La primera es la portada.
      </p>
    </div>
  );
}
