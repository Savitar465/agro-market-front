"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import ProductReviews from "@/components/products/ProductReviews";
import RecommendationsSection from "@/components/products/RecommendationsSection";
import {
  Button,
  Icon,
  ImageTile,
  QtyStepper,
  Stars,
  StockBadge,
} from "@/components/ui";
import { categoryMeta } from "@/lib/catalog";
import {
  estimatedDeliveryFromNow,
  formatDeliveryEstimate,
} from "@/lib/delivery";
import { formatCurrency, formatCurrencyShort } from "@/lib/format";
import { calculateDistance, formatDistance } from "@/lib/geo";
import { getSimilarProducts } from "@/lib/services/recommendations-http";
import { useStore } from "@/lib/store";

const Map = dynamic(() => import("@/components/map/Map"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "100%",
        width: "100%",
        background: "var(--surface-2)",
        display: "grid",
        placeItems: "center",
        color: "var(--muted)",
      }}
    >
      Cargando mapa…
    </div>
  ),
});

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    products,
    productsLoading,
    addToCart,
    userCoords,
    isFavorite,
    toggleFavorite,
  } = useStore();
  const product = products.find((p) => p.id === id);
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"desc" | "seller" | "delivery">("desc");

  if (productsLoading) {
    return (
      <div
        className="agro-wrap"
        style={{
          padding: "60px 0",
          textAlign: "center",
          color: "var(--muted)",
        }}
      >
        Cargando producto…
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="agro-wrap"
        style={{
          padding: "60px 0",
          textAlign: "center",
          color: "var(--muted)",
        }}
      >
        <p style={{ fontSize: 16 }}>Producto no encontrado.</p>
        <Link href="/store" style={{ textDecoration: "none" }}>
          <Button icon="arrowL" variant="outline" style={{ marginTop: 12 }}>
            Volver a productos
          </Button>
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product.id, qty);
    router.push("/cart");
  };

  const distance =
    userCoords && product.seller?.coords
      ? calculateDistance(userCoords, product.seller.coords)
      : null;

  const cat = categoryMeta(product.category);
  const gallery = product.images?.length ? product.images : [product.image];
  const thumbs = gallery.slice(0, 4);
  const outOfStock = product.stock === 0;

  return (
    <div className="agro-wrap" style={{ padding: "20px 0 60px" }}>
      {/* Breadcrumb */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 13,
          color: "var(--muted)",
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <Link href="/store" className="agro-crumb">
          Inicio
        </Link>
        <Icon name="chevR" size={13} />
        <Link
          href={`/store?category=${encodeURIComponent(product.category)}`}
          className="agro-crumb"
        >
          {cat.label}
        </Link>
        <Icon name="chevR" size={13} />
        <span style={{ color: "var(--ink)" }}>{product.name}</span>
      </nav>

      <div
        className="agro-2col"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}
      >
        {/* Gallery */}
        <div>
          <ImageTile
            src={gallery[0]}
            alt={product.description}
            tone={cat.tone}
            glyph={cat.glyph}
            ratio="1 / 1"
            rounded={18}
            label="foto del producto"
          />
          {thumbs.length > 1 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4,1fr)",
                gap: 10,
                marginTop: 12,
              }}
            >
              {thumbs.map((src, i) => (
                <div
                  key={i}
                  style={{
                    outline:
                      i === 0
                        ? "2px solid var(--primary)"
                        : "1px solid var(--border)",
                    borderRadius: 11,
                    overflow: "hidden",
                  }}
                >
                  <ImageTile
                    src={src}
                    alt={product.description}
                    tone={cat.tone + i * 8}
                    glyph={cat.glyph}
                    ratio="1 / 1"
                    rounded={10}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 12.5,
              fontWeight: 700,
              color: "var(--accent-ink)",
              background: "var(--accent)",
              padding: "5px 11px",
              borderRadius: 999,
            }}
          >
            <Icon name="sprout" size={13} stroke={2} />
            {cat.label}
          </span>
          <h1
            style={{
              fontFamily: "var(--display)",
              fontSize: 34,
              fontWeight: 700,
              margin: "12px 0 8px",
              letterSpacing: "-.01em",
            }}
          >
            {product.name}
          </h1>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            {product.seller && (
              <Link
                href={`/sellers/${product.seller.id}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  color: "var(--primary)",
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: "none",
                }}
              >
                <Icon name="store" size={16} />
                {product.seller.name}
              </Link>
            )}
            {typeof product.rating === "number" && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 14,
                  color: "var(--muted)",
                }}
              >
                <Stars value={product.rating} size={14} />
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 8,
              margin: "22px 0 6px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily: "var(--display)",
                fontSize: 38,
                fontWeight: 750,
                color: "var(--ink)",
                whiteSpace: "nowrap",
              }}
            >
              {formatCurrencyShort(product.price)}
            </span>
            {product.unit && (
              <span style={{ fontSize: 15, color: "var(--faint)" }}>
                / {product.unit}
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 22,
            }}
          >
            {product.stock !== undefined && (
              <StockBadge stock={product.stock} />
            )}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: 13,
                color: "var(--muted)",
              }}
            >
              <Icon name="clock" size={14} />
              Cosechado hoy
            </span>
          </div>

          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <QtyStepper
              value={qty}
              onChange={setQty}
              size="md"
              min={1}
              max={product.stock ?? 99}
            />
            <Button
              size="lg"
              full
              icon="cart"
              onClick={handleAddToCart}
              disabled={outOfStock}
              style={{ flex: 1 }}
            >
              {outOfStock
                ? "Agotado"
                : `Añadir al carrito · ${formatCurrency(product.price * qty)}`}
            </Button>
          </div>

          <Button
            variant="outline"
            full
            icon="heart"
            onClick={() => toggleFavorite(product.id)}
            className={isFavorite(product.id) ? "agro-fav-active" : undefined}
          >
            {isFavorite(product.id)
              ? "Guardado para después"
              : "Guardar para después"}
          </Button>

          {/* Trust strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 10,
              marginTop: 24,
            }}
          >
            {(
              [
                ["truck", "Entrega al día siguiente"],
                ["leaf", "Sin agroquímicos"],
                ["tag", "Precio justo al productor"],
              ] as const
            ).map(([ic, t]) => (
              <div
                key={t}
                style={{
                  background: "var(--surface-2)",
                  borderRadius: 12,
                  padding: "12px",
                  textAlign: "center",
                }}
              >
                <Icon name={ic} size={20} style={{ color: "var(--primary)" }} />
                <p
                  style={{
                    fontSize: 11.5,
                    color: "var(--muted)",
                    margin: "6px 0 0",
                    lineHeight: 1.3,
                  }}
                >
                  {t}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          marginTop: 44,
          borderBottom: "1px solid var(--border)",
          display: "flex",
          gap: 4,
        }}
      >
        {(
          [
            ["desc", "Descripción"],
            ["seller", "El productor"],
            ["delivery", "Entrega"],
          ] as const
        ).map(([k, t]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`agro-tab${tab === k ? " is-active" : ""}`}
            style={{
              borderBottomColor: tab === k ? "var(--primary)" : "transparent",
              color: tab === k ? "var(--ink)" : "var(--muted)",
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div
        style={{
          padding: "22px 0",
          maxWidth: 720,
          fontSize: 15,
          lineHeight: 1.7,
          color: "var(--muted)",
        }}
      >
        {tab === "desc" && <p style={{ margin: 0 }}>{product.description}</p>}

        {tab === "seller" &&
          (product.seller ? (
            <div style={{ display: "flex", gap: 16, alignItems: "start" }}>
              <span
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 13,
                  background: "var(--primary)",
                  color: "var(--primary-ink)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Icon name="sprout" size={28} />
              </span>
              <div>
                <b style={{ color: "var(--ink)", fontSize: 16 }}>
                  {product.seller.name}
                </b>
                {product.seller.location && (
                  <p style={{ margin: "6px 0 0" }}>{product.seller.location}</p>
                )}
                {distance !== null && (
                  <p
                    style={{
                      margin: "6px 0 12px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      color: "var(--primary)",
                      fontWeight: 600,
                    }}
                  >
                    <Icon name="pin" size={14} />a {formatDistance(distance)} de
                    tu ubicación
                  </p>
                )}
                <div style={{ marginTop: 12 }}>
                  <Link
                    href={`/sellers/${product.seller.id}`}
                    style={{ textDecoration: "none" }}
                  >
                    <Button variant="soft" size="sm" iconRight="arrowR">
                      Visitar la finca
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <p style={{ margin: 0 }}>
              Información del productor no disponible.
            </p>
          ))}

        {tab === "delivery" && (
          <div style={{ margin: 0 }}>
            <p
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                margin: "0 0 10px",
                color: "var(--primary)",
                fontWeight: 600,
              }}
            >
              <Icon name="truck" size={18} />
              Si hacés tu pedido ahora, lo recibís{" "}
              {formatDeliveryEstimate(estimatedDeliveryFromNow()) ??
                "muy pronto"}
              .
            </p>
            <p style={{ margin: 0 }}>
              Realiza tu pedido antes de las 18:00 y recíbelo al día siguiente
              en tu zona (no entregamos los domingos). Entregamos en frío para
              mantener la frescura
              {product.seller?.location
                ? ` desde ${product.seller.location}`
                : ""}
              .
            </p>
          </div>
        )}
      </div>

      {/* Seller map */}
      {product.seller?.coords && (
        <div
          style={{
            marginTop: 8,
            height: 256,
            width: "100%",
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid var(--border)",
          }}
        >
          <Map
            center={[product.seller.coords.lat, product.seller.coords.lng]}
            zoom={12}
            markers={[
              {
                position: [
                  product.seller.coords.lat,
                  product.seller.coords.lng,
                ],
                label: product.seller.name,
                href: `/sellers/${product.seller.id}`,
              },
            ]}
            userPosition={userCoords ? [userCoords.lat, userCoords.lng] : null}
            fitToMarkers={Boolean(userCoords)}
          />
        </div>
      )}

      {/* Product reviews + submission */}
      <ProductReviews productId={product.id} />

      {/* AI: content-based similar products (with natural-language rationale) */}
      <RecommendationsSection
        title="Productos similares"
        fetcher={() =>
          getSimilarProducts(product.id, { limit: 4, explain: true })
        }
        deps={[product.id]}
        userCoords={userCoords}
      />
    </div>
  );
}
