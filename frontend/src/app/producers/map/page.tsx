"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, Icon, PageTitle, Stars } from "@/components/ui";
import type { Coordinates } from "@/data/products";
import { formatDistance } from "@/lib/geo";
import { buildProducerSummaries, type ProducerSummary } from "@/lib/producers";
import { useStore } from "@/lib/store";

type MappableProducer = ProducerSummary & { coords: Coordinates };

const Map = dynamic(() => import("@/components/map/Map"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "grid",
        placeItems: "center",
        background: "var(--surface-2)",
        color: "var(--muted)",
        fontSize: 14,
      }}
    >
      Cargando mapa…
    </div>
  ),
});

// Roughly central Bolivia — used as the map fallback when neither the user nor
// any producer has coordinates yet.
const FALLBACK_CENTER: [number, number] = [-17.0, -65.0];

export default function ProducersMapPage() {
  const {
    sellers,
    products,
    productsLoading,
    userCoords,
    requestUserLocation,
    locationLoading,
  } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const producers = useMemo(
    () => buildProducerSummaries(sellers, products, userCoords),
    [sellers, products, userCoords],
  );

  // Only producers with coordinates can be placed on the map.
  const mappable = useMemo(
    () => producers.filter((p): p is MappableProducer => Boolean(p.coords)),
    [producers],
  );
  const withoutCoords = producers.length - mappable.length;

  const markers = useMemo(
    () =>
      mappable.map((p) => ({
        id: p.id,
        position: [p.coords.lat, p.coords.lng] as [number, number],
        label: p.name,
        popup: (
          <div style={{ minWidth: 150 }}>
            <span
              style={{
                display: "block",
                fontSize: 13.5,
                fontWeight: 700,
                color: "var(--ink)",
              }}
            >
              {p.name}
            </span>
            <span
              style={{
                display: "block",
                fontSize: 12,
                color: "var(--muted)",
                marginTop: 2,
              }}
            >
              {p.productCount} {p.productCount === 1 ? "producto" : "productos"}
              {p.distanceKm != null
                ? ` · a ${formatDistance(p.distanceKm)}`
                : ""}
            </span>
            <a
              href={`/sellers/${p.id}`}
              className="agro-textlink"
              style={{ marginTop: 6, display: "inline-flex" }}
            >
              Visitar la finca →
            </a>
          </div>
        ),
      })),
    [mappable],
  );

  const center: [number, number] = userCoords
    ? [userCoords.lat, userCoords.lng]
    : mappable[0]?.coords
      ? [mappable[0].coords.lat, mappable[0].coords.lng]
      : FALLBACK_CENTER;

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "end",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <PageTitle>Productores cerca de ti</PageTitle>
          <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 15 }}>
            Explorá las fincas en el mapa y descubrí quién produce más cerca.
          </p>
        </div>
        <Link href="/producers" style={{ textDecoration: "none" }}>
          <Button variant="outline" icon="grid">
            Ver lista
          </Button>
        </Link>
      </div>

      {!userCoords && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            background: "var(--primary-soft)",
            borderRadius: 12,
            padding: "12px 16px",
            marginBottom: 16,
          }}
        >
          <Icon name="pin" size={18} style={{ color: "var(--primary)" }} />
          <span style={{ fontSize: 14, color: "var(--ink)", flex: 1 }}>
            Compartí tu ubicación para ver las distancias y ordenar por
            cercanía.
          </span>
          <Button
            size="sm"
            icon="pin"
            onClick={() => void requestUserLocation()}
            disabled={locationLoading}
          >
            {locationLoading ? "Obteniendo…" : "Usar mi ubicación"}
          </Button>
        </div>
      )}

      {productsLoading && producers.length === 0 ? (
        <p style={{ color: "var(--muted)", padding: "40px 0" }}>
          Cargando productores…
        </p>
      ) : mappable.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "var(--surface-2)",
            borderRadius: 18,
            border: "1px solid var(--border)",
          }}
        >
          <Icon name="pin" size={36} style={{ opacity: 0.4 }} />
          <p style={{ marginTop: 12, fontSize: 15, color: "var(--muted)" }}>
            Ninguno de los productores tiene ubicación en el mapa todavía.
          </p>
          <Link href="/producers" style={{ textDecoration: "none" }}>
            <Button variant="outline" style={{ marginTop: 14 }}>
              Ver la lista de productores
            </Button>
          </Link>
        </div>
      ) : (
        <div
          className="agro-2col"
          style={{
            display: "grid",
            gridTemplateColumns: "360px 1fr",
            gap: 20,
            alignItems: "start",
          }}
        >
          {/* Side list, sorted by distance */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxHeight: 560,
              overflowY: "auto",
              paddingRight: 4,
            }}
          >
            {mappable.map((p) => {
              const active = p.id === selectedId;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  style={{
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    borderRadius: 12,
                    cursor: "pointer",
                    background: active
                      ? "var(--primary-soft)"
                      : "var(--surface)",
                    border: `1px solid ${active ? "var(--primary)" : "var(--border)"}`,
                  }}
                >
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      flexShrink: 0,
                      background: active
                        ? "var(--primary)"
                        : "var(--primary-soft)",
                      color: active ? "var(--primary-ink)" : "var(--primary)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Icon name="sprout" size={19} stroke={1.8} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span
                      className="agro-clamp-1"
                      style={{ fontSize: 14.5, fontWeight: 650 }}
                    >
                      {p.name}
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 12.5,
                        color: "var(--muted)",
                        marginTop: 2,
                      }}
                    >
                      <span>
                        {p.productCount}{" "}
                        {p.productCount === 1 ? "producto" : "productos"}
                      </span>
                      {p.distanceKm != null && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 3,
                            color: "var(--primary)",
                            fontWeight: 600,
                          }}
                        >
                          <Icon name="pin" size={11} />
                          {formatDistance(p.distanceKm)}
                        </span>
                      )}
                    </span>
                  </span>
                  {typeof p.rating === "number" && (
                    <Stars value={p.rating} size={12} showNum />
                  )}
                </button>
              );
            })}

            {withoutCoords > 0 && (
              <p
                style={{
                  fontSize: 12.5,
                  color: "var(--faint)",
                  margin: "8px 4px 0",
                }}
              >
                {withoutCoords} productor{withoutCoords === 1 ? "" : "es"} sin
                ubicación en el mapa.
              </p>
            )}
          </div>

          {/* Map */}
          <div
            style={{
              height: 560,
              width: "100%",
              position: "sticky",
              top: 90,
            }}
          >
            <Map
              center={center}
              zoom={12}
              markers={markers}
              userPosition={
                userCoords ? [userCoords.lat, userCoords.lng] : null
              }
              fitToMarkers
              selectedId={selectedId}
              onMarkerSelect={setSelectedId}
            />
          </div>
        </div>
      )}
    </div>
  );
}
