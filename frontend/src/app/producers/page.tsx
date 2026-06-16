"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ProducerCard from "@/components/sellers/ProducerCard";
import { Button, Icon, PageTitle } from "@/components/ui";
import { buildProducerSummaries } from "@/lib/producers";
import { useStore } from "@/lib/store";

export default function ProducersPage() {
  const { sellers, products, productsLoading, userCoords } = useStore();
  const [query, setQuery] = useState("");

  const producers = useMemo(
    () => buildProducerSummaries(sellers, products, userCoords),
    [sellers, products, userCoords],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? producers.filter(
        (p) =>
          p.name.toLowerCase().includes(normalizedQuery) ||
          (p.place ?? "").toLowerCase().includes(normalizedQuery),
      )
    : producers;

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        style={{
          marginBottom: 22,
          display: "flex",
          alignItems: "end",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <PageTitle>Productores locales</PageTitle>
          <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 15 }}>
            Conocé a las fincas y productores detrás de cada cosecha.
          </p>
        </div>
        <Link href="/producers/map" style={{ textDecoration: "none" }}>
          <Button variant="outline" icon="pin">
            Ver en mapa
          </Button>
        </Link>
      </div>

      <div
        className="agro-search-wrap"
        style={{ position: "relative", maxWidth: 420, marginBottom: 24 }}
      >
        <Icon
          name="search"
          size={18}
          style={{
            position: "absolute",
            left: 13,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--faint)",
          }}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar productor o región…"
          style={{
            width: "100%",
            padding: "11px 14px 11px 40px",
            borderRadius: 12,
            border: "1px solid var(--border)",
            background: "var(--surface-2)",
            fontFamily: "inherit",
            fontSize: 14,
            color: "var(--ink)",
            outline: "none",
          }}
        />
      </div>

      {productsLoading && producers.length === 0 ? (
        <p style={{ color: "var(--muted)", padding: "40px 0" }}>
          Cargando productores…
        </p>
      ) : filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "var(--surface-2)",
            borderRadius: 18,
            border: "1px solid var(--border)",
          }}
        >
          <Icon name="store" size={36} style={{ opacity: 0.4 }} />
          <p style={{ marginTop: 12, fontSize: 15, color: "var(--muted)" }}>
            {normalizedQuery
              ? "No encontramos productores que coincidan con tu búsqueda."
              : "Todavía no hay productores para mostrar."}
          </p>
          {normalizedQuery && (
            <Button
              variant="outline"
              onClick={() => setQuery("")}
              style={{ marginTop: 14 }}
            >
              Limpiar búsqueda
            </Button>
          )}
        </div>
      ) : (
        <>
          <p
            style={{
              fontSize: 13.5,
              color: "var(--muted)",
              margin: "0 0 16px",
            }}
          >
            <b style={{ color: "var(--ink)" }}>{filtered.length}</b> productor
            {filtered.length === 1 ? "" : "es"}
            {userCoords ? " · ordenados por cercanía" : ""}
          </p>
          <div className="agro-grid agro-grid-wide">
            {filtered.map((producer) => (
              <ProducerCard key={producer.id} producer={producer} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
