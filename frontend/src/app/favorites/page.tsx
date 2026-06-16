"use client";

import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { Button, Icon, PageTitle } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function FavoritesPage() {
  const { favorites, favoritesLoading, userCoords } = useStore();

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ marginBottom: 24 }}>
        <PageTitle>Mis favoritos</PageTitle>
        <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 15 }}>
          Los productos que guardaste para después.
        </p>
      </div>

      {favoritesLoading ? (
        <p style={{ color: "var(--muted)", padding: "40px 0" }}>
          Cargando favoritos…
        </p>
      ) : favorites.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "var(--surface-2)",
            borderRadius: 18,
            border: "1px solid var(--border)",
          }}
        >
          <span
            style={{
              display: "grid",
              placeItems: "center",
              width: 60,
              height: 60,
              borderRadius: 999,
              margin: "0 auto 16px",
              background: "var(--surface)",
              color: "var(--faint)",
            }}
          >
            <Icon name="heart" size={28} />
          </span>
          <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 6px" }}>
            Todavía no guardaste favoritos
          </p>
          <p
            style={{ color: "var(--muted)", margin: "0 0 18px", fontSize: 14 }}
          >
            Tocá el corazón en cualquier producto para guardarlo aquí.
          </p>
          <Link href="/store" style={{ textDecoration: "none" }}>
            <Button icon="store">Explorar la tienda</Button>
          </Link>
        </div>
      ) : (
        <div className="agro-grid">
          {favorites.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              userCoords={userCoords}
            />
          ))}
        </div>
      )}
    </div>
  );
}
