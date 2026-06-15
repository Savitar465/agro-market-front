"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { use } from "react";
import ProductCard from "@/components/products/ProductCard";
import { Badge, Button, Icon, ImageTile, Stars } from "@/components/ui";
import { calculateDistance, formatDistance } from "@/lib/geo";
import { useStore } from "@/lib/store";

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

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { sellers, products, userCoords } = useStore();
  const sellerProducts = products.filter((p) => p.seller?.id === id);

  // Prefer the registered seller profile, but fall back to the seller info
  // carried on the products so storefronts work even when the seller
  // directory has not loaded.
  const seller = sellers.find((s) => s.id === id) ?? sellerProducts[0]?.seller;

  if (!seller) {
    return (
      <div
        className="agro-wrap"
        style={{
          padding: "60px 0",
          textAlign: "center",
          color: "var(--muted)",
        }}
      >
        <Icon name="store" size={40} style={{ opacity: 0.4 }} />
        <p style={{ marginTop: 12, fontSize: 15 }}>
          No encontramos este productor.
        </p>
        <div style={{ marginTop: 16 }}>
          <Link href="/" className="agro-textlink">
            <Icon name="arrowL" size={16} />
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  const distance =
    userCoords && seller.coords
      ? calculateDistance(userCoords, seller.coords)
      : null;

  return (
    <div style={{ paddingBottom: 60 }}>
      {/* full-bleed cover */}
      <div style={{ position: "relative" }}>
        <ImageTile tone={150} glyph="store" ratio="" rounded={0}>
          <div style={{ height: 220 }} />
        </ImageTile>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, oklch(0% 0 0 / .35), transparent 60%)",
          }}
        />
      </div>

      <div
        className="agro-wrap"
        style={{ marginTop: -54, position: "relative" }}
      >
        {/* floating profile card */}
        <div
          className="agro-panel"
          style={{
            padding: 24,
            borderRadius: 18,
            display: "flex",
            gap: 22,
            flexWrap: "wrap",
            alignItems: "start",
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 16,
              background: "var(--primary)",
              color: "var(--primary-ink)",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icon name="sprout" size={38} stroke={1.8} />
          </div>
          <div style={{ flex: 1, minWidth: 240 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <h1
                style={{
                  fontFamily: "var(--display)",
                  fontSize: 28,
                  fontWeight: 700,
                  margin: 0,
                }}
              >
                {seller.name}
              </h1>
              <Badge icon="award">Verificado</Badge>
            </div>
            <p
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "var(--muted)",
                fontSize: 14,
                margin: "8px 0 0",
                flexWrap: "wrap",
              }}
            >
              <Icon name="pin" size={15} />
              {seller.location ?? "Ubicación no especificada"}
              {distance !== null && (
                <span>· a {formatDistance(distance)} de tu ubicación</span>
              )}
            </p>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              alignItems: "end",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <Stars value={4.8} size={16} />
              <span style={{ color: "var(--muted)", fontSize: 13 }}>
                (valoración)
              </span>
            </div>
          </div>
        </div>

        <div
          className="agro-2col"
          style={{
            display: "grid",
            gridTemplateColumns: "1.6fr 1fr",
            gap: 24,
            marginTop: 24,
          }}
        >
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 650, margin: "0 0 10px" }}>
              Nuestra historia
            </h3>
            <p
              style={{
                color: "var(--muted)",
                fontSize: 15,
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              En {seller.name} cultivamos con dedicación para llevar lo más
              fresco del campo directo a tu mesa. Cada cosecha refleja el
              trabajo de pequeños productores comprometidos con la calidad y el
              comercio justo.
            </p>

            <h3
              style={{
                fontSize: 18,
                fontWeight: 650,
                margin: "26px 0 14px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              Productos de {seller.name}
              {sellerProducts.length > 0 && (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--muted)",
                  }}
                >
                  ({sellerProducts.length})
                </span>
              )}
            </h3>
            {sellerProducts.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "48px 20px",
                  color: "var(--muted)",
                  border: "1px dashed var(--border)",
                  borderRadius: 16,
                }}
              >
                <Icon name="box" size={36} style={{ opacity: 0.4 }} />
                <p style={{ marginTop: 12, fontSize: 14 }}>
                  Este productor todavía no tiene productos publicados.
                </p>
              </div>
            ) : (
              <div className="agro-grid">
                {sellerProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    userCoords={userCoords}
                  />
                ))}
              </div>
            )}
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {seller.coords && (
              <div
                className="agro-panel"
                style={{ padding: 0, overflow: "hidden" }}
              >
                <div style={{ height: 240, width: "100%" }}>
                  <Map
                    center={[seller.coords.lat, seller.coords.lng]}
                    zoom={12}
                    markers={[
                      {
                        position: [seller.coords.lat, seller.coords.lng],
                        label: seller.name,
                      },
                    ]}
                    userPosition={
                      userCoords ? [userCoords.lat, userCoords.lng] : null
                    }
                    fitToMarkers={Boolean(userCoords)}
                  />
                </div>
                <div
                  style={{
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Icon
                    name="pin"
                    size={16}
                    style={{ color: "var(--primary)" }}
                  />
                  <span style={{ fontSize: 13.5, color: "var(--muted)" }}>
                    {seller.location ?? "Ubicación del productor"}
                    {distance !== null && ` · a ${formatDistance(distance)}`}
                  </span>
                </div>
              </div>
            )}

            <div
              style={{
                background: "var(--primary-soft)",
                borderRadius: 16,
                padding: 18,
              }}
            >
              <Icon
                name="truck"
                size={22}
                style={{ color: "var(--primary)" }}
              />
              <p style={{ fontSize: 14, fontWeight: 600, margin: "8px 0 4px" }}>
                Entrega local
              </p>
              <p
                style={{
                  fontSize: 13,
                  color: "var(--muted)",
                  margin: 0,
                  lineHeight: 1.5,
                }}
              >
                Pedidos antes de las 18:00 se entregan al día siguiente en tu
                zona.
              </p>
            </div>

            <Button
              icon="store"
              variant="outline"
              full
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Ver todos sus productos
            </Button>
          </aside>
        </div>
      </div>
    </div>
  );
}
