"use client";

import Link from "next/link";
import { Button, Icon, ImageTile, Stars } from "@/components/ui";
import type { Coordinates, Product } from "@/data/products";
import { categoryMeta } from "@/lib/catalog";
import { formatCurrencyShort } from "@/lib/format";
import { calculateDistance, formatDistance } from "@/lib/geo";
import { useStore } from "@/lib/store";

type ProductCardProps = {
  product: Product;
  userCoords?: Coordinates | null;
};

export default function ProductCard({ product, userCoords }: ProductCardProps) {
  const { addToCart, isFavorite, toggleFavorite } = useStore();
  const favorited = isFavorite(product.id);
  // Prefer the backend-computed distance; fall back to a local calculation
  // when the product came from an endpoint without coordinates.
  const distance =
    product.distanceKm ??
    (userCoords && product.seller?.coords
      ? calculateDistance(userCoords, product.seller.coords)
      : null);

  const cat = categoryMeta(product.category);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void addToCart(product.id, 1);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void toggleFavorite(product.id);
  };

  return (
    <Link
      href={`/products/${product.id}`}
      className="agro-card"
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--card-radius)",
        overflow: "hidden",
        height: "100%",
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <div style={{ position: "relative" }}>
        <ImageTile
          src={product.image}
          alt={product.description}
          tone={cat.tone}
          glyph={cat.glyph}
          ratio="4 / 3"
          label={product.category}
        />
        <button
          type="button"
          className={`agro-fav${favorited ? " agro-fav-active" : ""}`}
          onClick={handleToggleFavorite}
          aria-pressed={favorited}
          aria-label={
            favorited ? "Quitar de favoritos" : "Guardar en favoritos"
          }
          title={favorited ? "Quitar de favoritos" : "Guardar en favoritos"}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 32,
            height: 32,
            borderRadius: 999,
            background: "oklch(100% 0 0 / .85)",
            color: favorited ? "var(--danger)" : "var(--muted)",
            display: "grid",
            placeItems: "center",
            backdropFilter: "blur(3px)",
          }}
        >
          <Icon
            name="heart"
            size={16}
            style={favorited ? { fill: "var(--danger)" } : undefined}
          />
        </button>
        {product.stock !== undefined && product.stock <= 0 ? (
          <span
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              fontSize: 11,
              fontWeight: 700,
              color: "#fff",
              background: "var(--danger)",
              padding: "4px 9px",
              borderRadius: 999,
            }}
          >
            Agotado
          </span>
        ) : (
          product.season && (
            <span
              style={{
                position: "absolute",
                top: 10,
                left: 10,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11,
                fontWeight: 700,
                color: "var(--accent-ink)",
                background: "var(--accent)",
                padding: "4px 9px",
                borderRadius: 999,
              }}
            >
              <Icon name="sprout" size={12} stroke={2} />
              De temporada
            </span>
          )
        )}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "14px 15px 15px",
          gap: 4,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "start",
            gap: 8,
          }}
        >
          <h3
            className="agro-clamp-1"
            style={{
              fontSize: 15.5,
              fontWeight: 650,
              margin: 0,
              lineHeight: 1.25,
            }}
          >
            {product.name}
          </h3>
          {typeof product.rating === "number" && (
            <Stars value={product.rating} />
          )}
        </div>

        {product.seller && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              color: "var(--muted)",
              fontSize: 12.5,
              alignSelf: "start",
            }}
          >
            <Icon name="store" size={13} />
            <span className="agro-clamp-1">{product.seller.name}</span>
          </span>
        )}

        {distance !== null && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              color: "var(--faint)",
              fontSize: 12,
            }}
          >
            <Icon name="pin" size={12} />a {formatDistance(distance)}
          </span>
        )}

        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div style={{ lineHeight: 1.15 }}>
            <span
              style={{ fontSize: 18, fontWeight: 750, color: "var(--ink)" }}
            >
              {formatCurrencyShort(product.price)}
            </span>
            {product.unit && (
              <span
                style={{ fontSize: 12, color: "var(--faint)", marginLeft: 3 }}
              >
                / {product.unit}
              </span>
            )}
          </div>
          <Button
            size="sm"
            variant="soft"
            icon="plus"
            onClick={handleAdd}
            disabled={product.stock !== undefined && product.stock <= 0}
            style={{ flexShrink: 0 }}
          >
            Añadir
          </Button>
        </div>
      </div>
    </Link>
  );
}
