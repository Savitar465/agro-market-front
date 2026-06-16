"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import ImageUploader from "@/components/products/ImageUploader";
import { Button, Icon, PageTitle } from "@/components/ui";
import { categories, type Product, type ProductStatus } from "@/data/products";
import { useStore } from "@/lib/store";

type ProductFormValues = Omit<Product, "id" | "image" | "images" | "seller">;

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { inventory, inventoryLoading, refreshInventory, updateProduct } =
    useStore();
  const router = useRouter();
  const product = inventory.find((p) => p.id === id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ProductFormValues>();
  const [images, setImages] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  // Load the seller inventory if the user landed here directly.
  useEffect(() => {
    if (inventory.length === 0) {
      void refreshInventory();
    }
  }, [inventory.length, refreshInventory]);

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        unit: product.unit,
        category: product.category,
        stock: product.stock,
        season: product.season,
        featured: product.featured,
        status: product.status,
      });
      setImages(
        product.images && product.images.length > 0
          ? product.images
          : product.image
            ? [product.image]
            : [],
      );
    }
  }, [product, reset]);

  if (inventoryLoading && !product) {
    return (
      <div
        className="agro-wrap"
        style={{ padding: "28px 0 60px", color: "var(--muted)" }}
      >
        Cargando producto…
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="agro-wrap"
        style={{ padding: "28px 0 60px", color: "var(--muted)" }}
      >
        Producto no encontrado en tu inventario
      </div>
    );
  }

  const onSubmit = async (data: ProductFormValues) => {
    setFormError(null);

    if (images.length === 0) {
      setFormError("Conserva al menos una imagen del producto.");
      return;
    }

    try {
      await updateProduct({
        ...product,
        ...data,
        image: images[0],
        images,
      });
      router.push("/inventory");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el producto",
      );
    }
  };

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ marginBottom: 22 }}>
        <PageTitle>Editar producto</PageTitle>
        <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 14 }}>
          Actualiza la información de <b>{product.name}</b>.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 20,
          maxWidth: 760,
        }}
      >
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
            <Icon name="box" size={18} style={{ color: "var(--primary)" }} />{" "}
            Detalles del producto
          </h3>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
          >
            <div style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="name" className="agro-label">
                Nombre del producto
              </label>
              <input
                {...register("name", { required: true })}
                type="text"
                id="name"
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
                className="agro-field"
                style={{ minHeight: 90, resize: "vertical" }}
              />
            </div>

            <div>
              <label htmlFor="category" className="agro-label">
                Categoría
              </label>
              <div className="agro-select-wrap" style={{ width: "100%" }}>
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
              <label htmlFor="status" className="agro-label">
                Estado
              </label>
              <div className="agro-select-wrap" style={{ width: "100%" }}>
                <select
                  {...register("status")}
                  id="status"
                  className="agro-select"
                  style={{ flex: 1 }}
                >
                  <option value={"PUBLISHED" satisfies ProductStatus}>
                    Publicado
                  </option>
                  <option value={"SUSPENDED" satisfies ProductStatus}>
                    Suspendido
                  </option>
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
            <Icon name="tag" size={18} style={{ color: "var(--primary)" }} />{" "}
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
                placeholder="kg, docena, atado…"
                className="agro-field"
              />
            </div>
            <div>
              <label htmlFor="stock" className="agro-label">
                Stock
              </label>
              <input
                {...register("stock", {
                  required: true,
                  valueAsNumber: true,
                  min: 0,
                })}
                type="number"
                id="stock"
                className="agro-field"
              />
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
            <Icon name="grid" size={18} style={{ color: "var(--primary)" }} />{" "}
            Imágenes del producto
          </h3>
          <ImageUploader value={images} onChange={setImages} />
        </section>

        {formError && (
          <p style={{ color: "var(--danger)", fontSize: 14, margin: 0 }}>
            {formError}
          </p>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" icon="check" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </form>
    </div>
  );
}
