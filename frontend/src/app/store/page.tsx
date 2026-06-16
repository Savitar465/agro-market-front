"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/products/ProductCard";
import RecommendationsSection from "@/components/products/RecommendationsSection";
import { Button, Icon, ImageTile, SectionHead } from "@/components/ui";
import { categories, type Product } from "@/data/products";
import { categoryMeta } from "@/lib/catalog";
import { calculateDistance } from "@/lib/geo";
import { searchProducts } from "@/lib/services/products-http";
import {
  getMyRecommendations,
  getPopularRecommendations,
} from "@/lib/services/recommendations-http";
import { useStore } from "@/lib/store";

// Radius options (km) for the "within X km" filter.
const RADIUS_OPTIONS = [5, 10, 25, 50, 100, 250];
// The "Cerca de ti" rail only shows products within this many km.
const NEARBY_RADIUS_KM = 100;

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

export default function Page() {
  const {
    products,
    productsLoading,
    productsError,
    userCoords,
    requestUserLocation,
    locationLoading,
    locationError,
  } = useStore();
  const searchParams = useSearchParams();

  // Filters are kept in local state so they combine and update instantly
  // without a network round-trip. They are seeded from the URL so deep links
  // (navbar search, seller storefronts, category links) still work.
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [sortByProximity, setSortByProximity] = useState(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | "">("");
  const [showMap, setShowMap] = useState(false);
  const [nearbyProducts, setNearbyProducts] = useState<Product[]>([]);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setCategory(searchParams.get("category") ?? "");
    setSellerId(searchParams.get("seller") ?? "");
  }, [searchParams]);

  const toggleProximity = async () => {
    if (sortByProximity) {
      setSortByProximity(false);
      return;
    }
    const coords = userCoords ?? (await requestUserLocation());
    if (coords) setSortByProximity(true);
  };

  // "Cerca de ti": distance is computed server-side (Haversine in SQL) and
  // comes back as distanceKm on each product, sorted nearest-first.
  useEffect(() => {
    if (!userCoords) {
      setNearbyProducts([]);
      return;
    }
    let active = true;
    searchProducts({
      lat: userCoords.lat,
      lng: userCoords.lng,
      maxDistanceKm: NEARBY_RADIUS_KM,
      sortBy: "distance",
      sortOrder: "ASC",
      limit: 4,
    })
      .then((items) => {
        if (active) setNearbyProducts(items);
      })
      .catch(() => {
        if (active) setNearbyProducts([]);
      });
    return () => {
      active = false;
    };
  }, [userCoords]);

  // The producer list is derived from the catalog so every option yields
  // at least one product.
  const sellerOptions = useMemo(() => {
    const byId: Record<string, string> = {};
    products.forEach((p) => {
      if (p.seller) byId[p.seller.id] = p.seller.name;
    });
    return Object.entries(byId)
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const hasActiveFilters = Boolean(query || category || sellerId);

  // Featured = the curated "Destacados de la semana" the seller/admin flagged.
  // Falls back to the highest-rated products when nothing is flagged yet, so
  // the section never renders empty. Shown only on the unfiltered feed.
  const featuredProducts = useMemo(() => {
    const flagged = products.filter((p) => p.featured);
    const pool = flagged.length > 0 ? flagged : products;
    return [...pool]
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 4);
  }, [products]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    if (normalizedQuery) {
      const haystack = `${p.name} ${p.description} ${p.category}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    if (category && p.category !== category) return false;
    if (userCoords && maxDistanceKm !== "") {
      if (!p.seller?.coords) return false;
      if (calculateDistance(userCoords, p.seller.coords) > maxDistanceKm)
        return false;
    }
    return !(sellerId && p.seller?.id !== sellerId);
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortByProximity && userCoords && a.seller?.coords && b.seller?.coords) {
      const distA = calculateDistance(userCoords, a.seller.coords);
      const distB = calculateDistance(userCoords, b.seller.coords);
      return distA - distB;
    }
    return 0;
  });

  // One marker per producer (products share their seller's coords, so
  // per-product markers would stack on the same point).
  const sellerMapMarkers = useMemo(() => {
    // Plain object instead of Map: the Map identifier is shadowed by the
    // dynamically imported map component in this module.
    const bySeller: Record<
      string,
      { position: [number, number]; name: string; count: number }
    > = {};
    for (const p of sortedProducts) {
      if (!p.seller?.coords) continue;
      const existing = bySeller[p.seller.id];
      if (existing) {
        existing.count += 1;
      } else {
        bySeller[p.seller.id] = {
          position: [p.seller.coords.lat, p.seller.coords.lng],
          name: p.seller.name,
          count: 1,
        };
      }
    }
    return Object.entries(bySeller).map(([id, s]) => ({
      id,
      position: s.position,
      label: `${s.name} — ${s.count} producto${s.count === 1 ? "" : "s"}`,
      href: `/sellers/${id}`,
    }));
  }, [sortedProducts]);

  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setSellerId("");
  };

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
        Cargando productos…
      </div>
    );
  }

  if (productsError) {
    return (
      <div className="agro-wrap" style={{ padding: "40px 0" }}>
        <p
          style={{
            borderRadius: 12,
            background: "oklch(95% 0.05 28)",
            color: "var(--danger)",
            padding: "12px 16px",
            fontSize: 14,
            margin: 0,
          }}
        >
          {productsError}
        </p>
      </div>
    );
  }

  // A lightweight hero only on the clean, unfiltered feed. Stats use real
  // catalog counts — no invented data.
  const showHero = !hasActiveFilters && !showMap;
  const producerCount = sellerOptions.length;
  const heroTiles = featuredProducts.slice(0, 4);

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      {showHero && (
        <section
          className="agro-hero"
          style={{
            display: "grid",
            gridTemplateColumns: "1.05fr 1fr",
            gap: 36,
            alignItems: "center",
            padding: "8px 0 8px",
            marginBottom: 8,
          }}
        >
          <div>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                fontSize: 13,
                fontWeight: 600,
                color: "var(--primary)",
                background: "var(--primary-soft)",
                padding: "6px 12px",
                borderRadius: 999,
              }}
            >
              <Icon name="pin" size={14} />
              Productores locales cerca de ti
            </span>
            <h1
              style={{
                fontFamily: "var(--display)",
                fontSize: "clamp(34px, 4.5vw, 52px)",
                lineHeight: 1.04,
                letterSpacing: "-.02em",
                margin: "18px 0 0",
                fontWeight: 700,
              }}
            >
              Lo más fresco del campo,
              <br />
              <span style={{ color: "var(--primary)" }}>
                directo de quien lo cultiva.
              </span>
            </h1>
            <p
              style={{
                fontSize: 16.5,
                color: "var(--muted)",
                margin: "16px 0 26px",
                maxWidth: 480,
                lineHeight: 1.55,
              }}
            >
              Compra frutas, verduras y productos artesanales a precios justos,
              apoyando a pequeños productores bolivianos. Cosechado hoy, en tu
              mesa mañana.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Button
                size="lg"
                iconRight="arrowR"
                onClick={() =>
                  document
                    .getElementById("agro-grid")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                Explorar productos
              </Button>
              <Button
                size="lg"
                variant="outline"
                icon="pin"
                onClick={() => setShowMap(true)}
              >
                Ver mapa
              </Button>
            </div>
            <div
              style={{
                display: "flex",
                gap: 28,
                marginTop: 32,
                flexWrap: "wrap",
              }}
            >
              {[
                [String(producerCount), "productores locales"],
                [String(products.length), "productos disponibles"],
                ["100%", "cosecha del día"],
              ].map(([n, l]) => (
                <div key={l}>
                  <div
                    style={{
                      fontFamily: "var(--display)",
                      fontSize: 26,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {n}
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "var(--muted)",
                      marginTop: 4,
                    }}
                  >
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div
            className="agro-hero-tiles"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
          >
            {heroTiles.map((p, i) => {
              const cat = categoryMeta(p.category);
              return (
                <ImageTile
                  key={p.id}
                  src={p.image}
                  alt={p.name}
                  tone={cat.tone}
                  glyph={cat.glyph}
                  ratio={i % 3 === 0 ? "4 / 5" : "4 / 3"}
                  rounded={18}
                  label={cat.label}
                />
              );
            })}
          </div>
        </section>
      )}

      <SectionHead
        title="Productos"
        sub="Cosecha reciente de productores verificados"
        right={
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
            }}
          >
            <Button
              variant={showMap ? "primary" : "outline"}
              size="sm"
              icon={showMap ? "grid" : "pin"}
              onClick={() => setShowMap(!showMap)}
            >
              {showMap ? "Ver lista" : "Ver mapa"}
            </Button>
            <Link href="/sell" style={{ textDecoration: "none" }}>
              <Button size="sm" icon="plus">
                Publicar producto
              </Button>
            </Link>
          </div>
        }
      />

      {/* Search + producer filter */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
          }}
        >
          <div className="agro-select-wrap" style={{ flex: 1, minWidth: 220 }}>
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por nombre, descripción o categoría"
              className="agro-select"
              style={{ appearance: "auto" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpiar búsqueda"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--muted)",
                  display: "inline-flex",
                }}
              >
                <Icon name="x" size={15} />
              </button>
            )}
          </div>

          <div className="agro-select-wrap">
            <Icon name="store" size={15} />
            <select
              value={sellerId}
              onChange={(e) => setSellerId(e.target.value)}
              className="agro-select"
            >
              <option value="">Todos los productores</option>
              {sellerOptions.map((seller) => (
                <option key={seller.id} value={seller.id}>
                  {seller.name}
                </option>
              ))}
            </select>
            <Icon name="chevD" size={14} />
          </div>
        </div>

        {/* Sort / proximity / distance controls */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
          }}
        >
          <button
            onClick={toggleProximity}
            disabled={locationLoading}
            className="agro-chip"
            style={{
              background: sortByProximity ? "var(--primary)" : "var(--surface)",
              color: sortByProximity ? "var(--primary-ink)" : "var(--ink)",
              borderColor: sortByProximity ? "var(--primary)" : "var(--border)",
              opacity: locationLoading ? 0.6 : 1,
              cursor: locationLoading ? "default" : "pointer",
            }}
          >
            <Icon name="pin" size={15} />
            {locationLoading
              ? "Obteniendo ubicación…"
              : sortByProximity
                ? "Cerca de mí"
                : "Cerca de mí"}
          </button>

          {userCoords && (
            <div className="agro-select-wrap">
              <Icon name="sliders" size={15} />
              <select
                value={maxDistanceKm}
                onChange={(e) =>
                  setMaxDistanceKm(
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
                className="agro-select"
                aria-label="Filtrar por distancia máxima"
              >
                <option value="">Cualquier distancia</option>
                {RADIUS_OPTIONS.map((km) => (
                  <option key={km} value={km}>
                    Hasta {km} km
                  </option>
                ))}
              </select>
              <Icon name="chevD" size={14} />
            </div>
          )}
        </div>
      </div>

      {locationError && (
        <p
          style={{
            marginBottom: 16,
            borderRadius: 12,
            background: "oklch(95% 0.05 28)",
            color: "var(--danger)",
            padding: "10px 14px",
            fontSize: 13.5,
          }}
        >
          {locationError}
        </p>
      )}

      {/* Category filter */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
          marginBottom: 28,
        }}
      >
        <button
          onClick={() => setCategory("")}
          className={`agro-cat${!category ? " is-active" : ""}`}
        >
          Todo
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`agro-cat${category === c ? " is-active" : ""}`}
          >
            {categoryMeta(c).label}
          </button>
        ))}
      </div>

      {showMap ? (
        <div
          style={{
            height: 600,
            width: "100%",
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid var(--border)",
          }}
        >
          <Map
            center={
              userCoords
                ? [userCoords.lat, userCoords.lng]
                : [39.8283, -98.5795]
            }
            zoom={userCoords ? 10 : 4}
            markers={sellerMapMarkers}
            userPosition={userCoords ? [userCoords.lat, userCoords.lng] : null}
            fitToMarkers={sellerMapMarkers.length > 0}
          />
        </div>
      ) : (
        <>
          {/* AI: personalized hybrid recommendations (falls back to popular
              for anonymous users / cold start). Shown only on the clean feed. */}
          {!hasActiveFilters && (
            <RecommendationsSection
              title="Recomendados para ti"
              fetcher={() =>
                getMyRecommendations({ limit: 4, explain: true }).catch(() =>
                  getPopularRecommendations({ limit: 4, explain: true }),
                )
              }
              userCoords={userCoords}
            />
          )}

          {/* Nearby products — distance computed by the backend */}
          {!hasActiveFilters && nearbyProducts.length > 0 && (
            <section style={{ marginBottom: 44 }}>
              <SectionHead
                title="Cerca de ti"
                sub={`A menos de ${NEARBY_RADIUS_KM} km de tu ubicación`}
              />
              <div className="agro-grid">
                {nearbyProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    userCoords={userCoords}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Featured products — only on the unfiltered feed */}
          {!hasActiveFilters && featuredProducts.length > 0 && (
            <section style={{ marginBottom: 44 }}>
              <SectionHead
                title="Destacados de la semana"
                sub="Una selección curada de nuestros productores"
              />
              <div className="agro-grid">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    userCoords={userCoords}
                  />
                ))}
              </div>
            </section>
          )}

          <section id="agro-grid" style={{ scrollMarginTop: 120 }}>
            <SectionHead
              title={hasActiveFilters ? "Resultados" : "Todos los productos"}
              sub={
                sortByProximity
                  ? "Ordenado por cercanía a tu ubicación"
                  : undefined
              }
              right={
                <span style={{ fontSize: 13.5, color: "var(--muted)" }}>
                  <b style={{ color: "var(--ink)" }}>{sortedProducts.length}</b>{" "}
                  producto
                  {sortedProducts.length === 1 ? "" : "s"}
                </span>
              }
            />

            {sortedProducts.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "var(--muted)",
                  border: "1px dashed var(--border)",
                  borderRadius: 16,
                }}
              >
                <Icon name="search" size={40} style={{ opacity: 0.4 }} />
                <p style={{ marginTop: 12, fontSize: 15 }}>
                  No encontramos productos con esos filtros.
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="agro-textlink"
                    style={{ marginTop: 8 }}
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            ) : (
              <div className="agro-grid">
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    userCoords={userCoords}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
