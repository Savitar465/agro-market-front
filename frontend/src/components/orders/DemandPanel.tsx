"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/format";
import {
  type DemandAnalysis,
  getDemandAnalysis,
} from "@/lib/services/recommendations-http";

type DemandPanelProps = {
  from?: string;
  to?: string;
};

/**
 * Simple demand-analysis dashboard (no charting lib): totals, best sellers and
 * demand by category, computed server-side from the order history. Shares the
 * page's date filter via `from`/`to`.
 */
export default function DemandPanel({ from, to }: DemandPanelProps) {
  const [data, setData] = useState<DemandAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getDemandAnalysis({
      from: from || undefined,
      to: to || undefined,
      topLimit: 5,
    })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar la demanda",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [from, to]);

  if (loading) {
    return (
      <div className="agro-panel" style={{ marginTop: 8 }}>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
          Cargando análisis de demanda…
        </p>
      </div>
    );
  }

  if (error || !data) {
    return null; // demand is auxiliary — never block the sales page
  }

  const maxProductUnits = Math.max(
    1,
    ...data.topProducts.map((p) => p.unitsSold),
  );
  const maxCategoryUnits = Math.max(
    1,
    ...data.byCategory.map((c) => c.unitsSold),
  );

  return (
    <div className="agro-panel" style={{ marginTop: 8 }}>
      <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
        Análisis de demanda
      </h2>
      <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--muted)" }}>
        Calculado sobre los pedidos completados del mercado.
      </p>

      {/* Totals */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
          margin: "16px 0 8px",
        }}
      >
        {[
          ["Unidades vendidas", String(data.totals.unitsSold)],
          ["Ingresos", formatCurrency(data.totals.revenue)],
          ["Pedidos", String(data.totals.orderCount)],
        ].map(([label, value]) => (
          <div
            key={label}
            style={{
              background: "var(--surface-2)",
              borderRadius: 12,
              padding: "12px 14px",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 750, color: "var(--ink)" }}>
              {value}
            </div>
            <div
              style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>

      {data.totals.orderCount === 0 ? (
        <p style={{ marginTop: 12, fontSize: 14, color: "var(--muted)" }}>
          Todavía no hay ventas para analizar en este período.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginTop: 16,
          }}
        >
          <DemandList
            title="Más demandados"
            rows={data.topProducts.map((p) => ({
              label: p.name ?? "Producto",
              units: p.unitsSold,
              max: maxProductUnits,
            }))}
          />
          <DemandList
            title="Por categoría"
            rows={data.byCategory.map((c) => ({
              label: c.category,
              units: c.unitsSold,
              max: maxCategoryUnits,
            }))}
          />
        </div>
      )}
    </div>
  );
}

type DemandRow = { label: string; units: number; max: number };

function DemandList({ title, rows }: { title: string; rows: DemandRow[] }) {
  return (
    <div>
      <h3
        style={{
          margin: "0 0 10px",
          fontSize: 13,
          fontWeight: 700,
          color: "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: ".04em",
        }}
      >
        {title}
      </h3>
      <ul
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {rows.length === 0 ? (
          <li style={{ fontSize: 13, color: "var(--faint)" }}>Sin datos</li>
        ) : (
          rows.map((row) => (
            <li key={row.label}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13.5,
                  marginBottom: 4,
                }}
              >
                <span className="agro-clamp-1" style={{ color: "var(--ink)" }}>
                  {row.label}
                </span>
                <span style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>
                  {row.units} uds
                </span>
              </div>
              <div
                style={{
                  height: 7,
                  borderRadius: 999,
                  background: "var(--surface-2)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${Math.round((row.units / row.max) * 100)}%`,
                    background: "var(--primary)",
                    borderRadius: 999,
                  }}
                />
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
