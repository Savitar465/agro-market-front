"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import ImageUploader from "@/components/products/ImageUploader";
import {
  Button,
  Icon,
  ImageTile,
  PageTitle,
  StockBadge,
} from "@/components/ui";
import { categories, type Product } from "@/data/products";
import { categoryMeta } from "@/lib/catalog";
import { formatCurrencyShort } from "@/lib/format";
import { useStore } from "@/lib/store";

type ProductFormValues = Omit<Product, "id" | "image" | "images" | "seller">;

export default function Page() {
  const { addProduct, userCoords, setUserCoords } = useStore();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<ProductFormValues>();
  const [images, setImages] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!userCoords) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location", error);
        },
      );
    }
  }, [userCoords, setUserCoords]);

  const onSubmit = async (data: ProductFormValues) => {
    setFormError(null);

    if (images.length === 0) {
      setFormError("Sube al menos una imagen del producto.");
      return;
    }

    try {
      await addProduct({
        ...data,
        image: images[0],
        images,
      });
      router.push("/inventory");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo crear el producto",
      );
    }
  };

  // Live preview values
  const watchedName = watch("name");
  const watchedPrice = watch("price");
  const watchedCategory = watch("category");
  const watchedStock = watch("stock");
  const previewMeta = categoryMeta(watchedCategory);

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ marginBottom: 22 }}>
        <PageTitle>Añadir un producto</PageTitle>
        <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 14 }}>
          Esta información se mostrará públicamente, así que cuida lo que
          compartes.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div
          className="agro-2col"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 320px",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left: form fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <section className="agro-panel">
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 650,
                  margin: "0 0 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Icon
                  name="box"
                  size={18}
                  style={{ color: "var(--primary)" }}
                />{" "}
                Detalles del producto
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                <div style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="name" className="agro-label">
                    Nombre del producto
                  </label>
                  <input
                    {...register("name", { required: true })}
                    type="text"
                    id="name"
                    placeholder="Ej. Tomates frescos de rama"
                    className="agro-field"
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="description" className="agro-label">
                    Descripción
                  </label>
                  <textarea
                    {...register("description", { required: true })}
                    id="description"
                    rows={3}
                    placeholder="Cuéntale al comprador qué hace especial a tu producto…"
                    className="agro-field"
                    style={{ minHeight: 90, resize: "vertical" }}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="category" className="agro-label">
                    Categoría
                  </label>
                  <div className="agro-select-wrap" style={{ width: "100%" }}>
                    <Icon name={previewMeta.glyph} size={15} />
                    <select
                      {...register("category", { required: true })}
                      id="category"
                      className="agro-select"
                      style={{ flex: 1 }}
                    >
                      {categories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <Icon name="chevD" size={14} />
                  </div>
                </div>

                <div>
                  <label htmlFor="season" className="agro-label">
                    Temporada{" "}
                    <span style={{ color: "var(--faint)" }}>(opcional)</span>
                  </label>
                  <input
                    {...register("season")}
                    type="text"
                    id="season"
                    placeholder="Ej. Verano, Invierno…"
                    className="agro-field"
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    alignSelf: "end",
                    paddingBottom: 10,
                  }}
                >
                  <input
                    {...register("featured")}
                    type="checkbox"
                    id="featured"
                    style={{
                      width: 17,
                      height: 17,
                      accentColor: "var(--primary)",
                    }}
                  />
                  <label
                    htmlFor="featured"
                    className="agro-label"
                    style={{ margin: 0, cursor: "pointer" }}
                  >
                    Destacar esta semana
                  </label>
                </div>
              </div>
            </section>

            <section className="agro-panel">
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 650,
                  margin: "0 0 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Icon
                  name="tag"
                  size={18}
                  style={{ color: "var(--primary)" }}
                />{" "}
                Precio y stock
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 14,
                }}
              >
                <div>
                  <label htmlFor="price" className="agro-label">
                    Precio (Bs)
                  </label>
                  <input
                    {...register("price", {
                      required: true,
                      valueAsNumber: true,
                      min: 0,
                    })}
                    type="number"
                    id="price"
                    step="0.01"
                    placeholder="0,00"
                    className="agro-field"
                  />
                </div>
                <div>
                  <label htmlFor="unit" className="agro-label">
                    Unidad
                  </label>
                  <input
                    {...register("unit")}
                    type="text"
                    id="unit"
                    placeholder="kg, unidad, docena…"
                    className="agro-field"
                  />
                </div>
                <div>
                  <label htmlFor="stock" className="agro-label">
                    Stock inicial
                  </label>
                  <input
                    {...register("stock", {
                      required: true,
                      valueAsNumber: true,
                      min: 0,
                    })}
                    type="number"
                    id="stock"
                    placeholder="0"
                    className="agro-field"
                  />
                </div>
              </div>
            </section>

            {formError && (
              <p style={{ color: "var(--danger)", fontSize: 14, margin: 0 }}>
                {formError}
              </p>
            )}

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancelar
              </Button>
              <Button type="submit" icon="check" disabled={isSubmitting}>
                {isSubmitting ? "Guardando…" : "Publicar producto"}
              </Button>
            </div>
          </div>

          {/* Right: upload + live preview */}
          <aside
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              position: "sticky",
              top: 90,
            }}
          >
            <section className="agro-panel">
              <label className="agro-label">Foto del producto</label>
              <ImageUploader value={images} onChange={setImages} />
            </section>

            <section className="agro-panel">
              <label className="agro-label" style={{ marginBottom: 12 }}>
                Vista previa
              </label>
              <ImageTile
                src={images[0] ?? null}
                alt={watchedName || "Producto"}
                tone={previewMeta.tone}
                glyph={previewMeta.glyph}
                ratio="4 / 3"
                rounded={12}
              />
              <div style={{ marginTop: 12 }}>
                <p
                  className="agro-clamp-2"
                  style={{ margin: 0, fontSize: 14, fontWeight: 650 }}
                >
                  {watchedName || "Nombre del producto"}
                </p>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: 12.5,
                    color: "var(--muted)",
                  }}
                >
                  {previewMeta.label}
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <b style={{ fontSize: 16 }}>
                    {formatCurrencyShort(watchedPrice || 0)}
                  </b>
                  <StockBadge stock={Number(watchedStock) || 0} />
                </div>
              </div>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
