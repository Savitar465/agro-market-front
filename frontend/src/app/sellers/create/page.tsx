"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Icon, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import {
  createSeller,
  getSellerByUserId,
  type SellerProfile,
  updateSeller,
} from "@/lib/services/sellers-http";
import { useStore } from "@/lib/store";

const LocationPicker = dynamic(
  () => import("@/components/map/LocationPicker"),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-full w-full flex items-center justify-center"
        style={{
          background: "var(--surface-2)",
          color: "var(--muted)",
          fontSize: 14,
        }}
      >
        Cargando mapa…
      </div>
    ),
  },
);

type SellerFormValues = {
  name: string;
  location?: string;
  region?: string;
  story?: string;
  /** Comma- or newline-separated, split into an array on submit. */
  practices?: string;
  /** Comma-separated, split into an array on submit. */
  tags?: string;
  since?: number;
};

/** Splits a comma/newline-separated string into a trimmed, non-empty list. */
function splitList(value?: string): string[] | undefined {
  if (!value) return undefined;
  const items = value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

export default function Page() {
  const { user } = useAuth();
  const {
    refreshSellers,
    requestUserLocation,
    locationLoading,
    locationError,
  } = useStore();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<SellerFormValues>();

  const [loading, setLoading] = useState(true);
  const [existing, setExisting] = useState<SellerProfile | null>(null);
  const [coords, setCoords] = useState<
    { lat: number; lng: number } | undefined
  >(undefined);
  const [formError, setFormError] = useState<string | null>(null);

  // Load the current user's seller profile (if any) so this page edits it.
  useEffect(() => {
    let active = true;
    if (!user) return;
    (async () => {
      try {
        const profile = await getSellerByUserId(user.id);
        if (!active) return;
        if (profile) {
          setExisting(profile);
          setCoords(profile.coords);
          reset({
            name: profile.name,
            location: profile.location,
            region: profile.region,
            story: profile.story,
            practices: profile.practices?.join(", "),
            tags: profile.tags?.join(", "),
            since: profile.since,
          });
        } else {
          reset({ name: user.name });
        }
      } catch (err) {
        if (active)
          setFormError(
            err instanceof Error ? err.message : "No se pudo cargar el perfil",
          );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, reset]);

  const useMyLocation = async () => {
    const location = await requestUserLocation();
    if (location) setCoords(location);
  };

  const onSubmit = async (data: SellerFormValues) => {
    setFormError(null);
    const payload = {
      name: data.name,
      location: data.location,
      coords,
      region: data.region || undefined,
      story: data.story || undefined,
      practices: splitList(data.practices),
      tags: splitList(data.tags),
      since:
        data.since !== undefined && !Number.isNaN(Number(data.since))
          ? Number(data.since)
          : undefined,
    };

    try {
      if (existing) {
        await updateSeller(existing.id, payload);
      } else {
        await createSeller(payload);
      }
      await refreshSellers();
      router.push("/profile");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo guardar el perfil",
      );
    }
  };

  if (loading) {
    return (
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Cargando perfil…</p>
      </div>
    );
  }

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{
          maxWidth: 720,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <section className="agro-panel">
          <PageTitle style={{ fontSize: 24 }}>
            {existing ? "Mi perfil de vendedor" : "Crear perfil de vendedor"}
          </PageTitle>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--muted)" }}>
            Esta información se mostrará públicamente en tu tienda de productor.
          </p>

          <div
            style={{
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div>
              <label htmlFor="name" className="agro-label">
                Nombre de la tienda
              </label>
              <input
                {...register("name", { required: true })}
                type="text"
                id="name"
                className="agro-field"
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
              }}
            >
              <div>
                <label htmlFor="location" className="agro-label">
                  Ubicación
                </label>
                <input
                  {...register("location")}
                  type="text"
                  id="location"
                  placeholder="Ciudad, Provincia"
                  className="agro-field"
                />
              </div>
              <div>
                <label htmlFor="region" className="agro-label">
                  Región / departamento
                </label>
                <input
                  {...register("region")}
                  type="text"
                  id="region"
                  placeholder="Ej. Cochabamba"
                  className="agro-field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="since" className="agro-label">
                Año de fundación{" "}
                <span style={{ color: "var(--faint)" }}>(opcional)</span>
              </label>
              <input
                {...register("since", { valueAsNumber: true, min: 1900 })}
                type="number"
                id="since"
                placeholder="Ej. 2015"
                className="agro-field"
                style={{ maxWidth: 200 }}
              />
            </div>

            <div>
              <label htmlFor="story" className="agro-label">
                Nuestra historia
              </label>
              <textarea
                {...register("story")}
                id="story"
                rows={4}
                placeholder="Contá quién está detrás de la finca y qué la hace especial…"
                className="agro-field"
                style={{ minHeight: 110, resize: "vertical" }}
              />
            </div>

            <div>
              <label htmlFor="practices" className="agro-label">
                Prácticas de cultivo
              </label>
              <input
                {...register("practices")}
                type="text"
                id="practices"
                placeholder="Separá con comas: Sin agroquímicos, Riego por goteo…"
                className="agro-field"
              />
            </div>

            <div>
              <label htmlFor="tags" className="agro-label">
                Etiquetas
              </label>
              <input
                {...register("tags")}
                type="text"
                id="tags"
                placeholder="Separá con comas: Orgánico, Familiar, Local…"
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
              margin: "0 0 6px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Icon name="pin" size={18} style={{ color: "var(--primary)" }} />
            Ubicación en el mapa
          </h3>
          <p
            style={{ margin: "0 0 14px", fontSize: 14, color: "var(--muted)" }}
          >
            Hacé clic en el mapa o arrastrá el marcador para fijar dónde están
            tus productos. Los compradores verán la distancia hasta vos.
          </p>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <Button
              type="button"
              variant="outline"
              icon="pin"
              onClick={useMyLocation}
              disabled={locationLoading}
            >
              {locationLoading ? "Obteniendo ubicación…" : "Usar mi ubicación"}
            </Button>
            <span style={{ fontSize: 14, color: "var(--muted)" }}>
              {coords
                ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                : "Sin coordenadas (opcional, permite mostrar distancias y el mapa de tu tienda)"}
            </span>
          </div>
          {locationError && (
            <p
              style={{
                margin: "8px 0 0",
                fontSize: 14,
                color: "var(--danger)",
              }}
            >
              {locationError}
            </p>
          )}
          <div
            style={{
              marginTop: 14,
              height: 288,
              width: "100%",
              overflow: "hidden",
              borderRadius: 12,
              border: "1px solid var(--border)",
            }}
          >
            <LocationPicker value={coords} onChange={setCoords} />
          </div>
        </section>

        {formError && (
          <p style={{ margin: 0, fontSize: 14, color: "var(--danger)" }}>
            {formError}
          </p>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Guardando…"
              : existing
                ? "Guardar cambios"
                : "Crear perfil"}
          </Button>
        </div>
      </form>
    </div>
  );
}
