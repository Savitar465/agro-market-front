"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Button,
  Icon,
  type IconName,
  ImageTile,
  PageTitle,
} from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import {
  getSellerAnalytics,
  type SellerAnalytics,
  type SellerSalesBar,
} from "@/lib/services/orders-http";

function StatCard({
  icon,
  label,
  value,
  tone,
  sub,
}: {
  icon: IconName;
  label: string;
  value: number | string;
  tone: number;
  sub?: string;
}) {
  return (
    <div className="agro-panel" style={{ padding: 18 }}>
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: `oklch(94% 0.05 ${tone})`,
          color: `oklch(45% 0.12 ${tone})`,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon name={icon} size={20} />
      </span>
      <div
        style={{
          fontFamily: "var(--display)",
          fontSize: 26,
          fontWeight: 700,
          marginTop: 14,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 5 }}>
        {label}
      </div>
      {sub ? (
        <div style={{ fontSize: 12, color: "var(--faint)", marginTop: 3 }}>
          {sub}
        </div>
      ) : null}
    </div>
  );
}

function weekdayLabel(date: string): string {
  // Format the UTC day bucket without letting the local timezone shift it.
  return new Date(`${date}T12:00:00Z`)
    .toLocaleDateString("es-BO", { weekday: "short", timeZone: "UTC" })
    .replace(".", "");
}

function MiniBars({ bars }: { bars: SellerSalesBar[] }) {
  const max = Math.max(1, ...bars.map((b) => b.total));
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${bars.length}, 1fr)`,
        gap: 10,
        alignItems: "end",
        height: 180,
      }}
    >
      {bars.map((bar) => {
        const pct = (bar.total / max) * 100;
        return (
          <div
            key={bar.date}
            title={`${bar.date}: ${formatCurrency(bar.total)}`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              height: "100%",
              justifyContent: "flex-end",
            }}
          >
            <span style={{ fontSize: 11, color: "var(--faint)" }}>
              {bar.total > 0 ? Math.round(bar.total) : ""}
            </span>
            <div
              style={{
                width: "100%",
                maxWidth: 34,
                height: `${Math.max(pct, bar.total > 0 ? 4 : 1.5)}%`,
                borderRadius: "6px 6px 0 0",
                background:
                  bar.total > 0 ? "var(--primary)" : "var(--surface-2)",
                transition: "height .2s",
              }}
            />
            <span
              style={{
                fontSize: 11,
                color: "var(--muted)",
                textTransform: "capitalize",
              }}
            >
              {weekdayLabel(bar.date)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function SellerAnalyticsPage() {
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getSellerAnalytics()
      .then((analytics) => active && setData(analytics))
      .catch(
        (err) =>
          active &&
          setError(err instanceof Error ? err.message : "Error al cargar"),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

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
          <PageTitle>Resumen de ventas</PageTitle>
          <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 15 }}>
            El pulso de tu tienda: ventas, mejores productos y métricas del mes.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/orders/sales" style={{ textDecoration: "none" }}>
            <Button variant="outline" icon="clipboard">
              Pedidos recibidos
            </Button>
          </Link>
          <Link href="/inventory" style={{ textDecoration: "none" }}>
            <Button variant="outline" icon="box">
              Mi inventario
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--muted)", padding: "40px 0" }}>
          Cargando métricas…
        </p>
      ) : error || !data ? (
        <p style={{ color: "var(--danger)" }}>{error ?? "Sin datos"}</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            className="agro-stat-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 14,
            }}
          >
            <StatCard
              icon="tag"
              label="Ventas de la semana"
              value={formatCurrency(data.weekSales)}
              tone={40}
              sub="Últimos 7 días"
            />
            <StatCard
              icon="clipboard"
              label="Pedidos nuevos"
              value={data.newOrders}
              tone={75}
              sub="Últimos 7 días"
            />
            <StatCard
              icon="star"
              label="Valoración"
              value={data.rating !== null ? data.rating.toFixed(1) : "—"}
              tone={95}
              sub={
                data.rating !== null
                  ? "Promedio de tus productos"
                  : "Sin valoraciones aún"
              }
            />
            <StatCard
              icon="box"
              label="Productos activos"
              value={data.activeProducts}
              tone={150}
              sub="Publicados"
            />
          </div>

          <div
            className="agro-2col"
            style={{
              display: "grid",
              gridTemplateColumns: "1.6fr 1fr",
              gap: 18,
              alignItems: "start",
            }}
          >
            <div className="agro-panel">
              <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700 }}>
                Ventas de la semana
              </h3>
              <MiniBars bars={data.weeklyBars} />
            </div>

            <div className="agro-panel">
              <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>
                Este mes
              </h3>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "var(--display)",
                      fontSize: 28,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {formatCurrency(data.monthRevenue)}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "var(--muted)",
                      marginTop: 5,
                    }}
                  >
                    Ingresos del mes
                  </div>
                </div>
                <div
                  style={{
                    borderTop: "1px solid var(--border)",
                    paddingTop: 16,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--display)",
                      fontSize: 28,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {formatCurrency(data.avgTicket)}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "var(--muted)",
                      marginTop: 5,
                    }}
                  >
                    Ticket medio
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="agro-panel"
            style={{ padding: 0, overflow: "hidden" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "15px 18px",
                borderBottom: "1px solid var(--border)",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              <Icon name="award" size={17} />
              Más vendidos
            </div>
            {data.bestSellers.length === 0 ? (
              <div
                style={{
                  padding: "32px 18px",
                  textAlign: "center",
                  color: "var(--muted)",
                  fontSize: 14,
                }}
              >
                Todavía no registraste ventas.
              </div>
            ) : (
              data.bestSellers.map((product, index) => (
                <div
                  key={`${product.productId ?? "x"}-${index}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "12px 18px",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      fontFamily: "var(--display)",
                      fontWeight: 700,
                      color: "var(--faint)",
                      flexShrink: 0,
                    }}
                  >
                    {index + 1}
                  </span>
                  <div style={{ width: 42, flexShrink: 0, borderRadius: 8 }}>
                    <ImageTile
                      src={product.image}
                      alt={product.name}
                      glyph="leaf"
                      ratio="1 / 1"
                      rounded={8}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      className="agro-clamp-1"
                      style={{ fontWeight: 600, fontSize: 14 }}
                    >
                      {product.productId ? (
                        <Link
                          href={`/products/${product.productId}`}
                          className="agro-link-hover"
                          style={{ color: "inherit", textDecoration: "none" }}
                        >
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                      {product.quantity} unidades vendidas
                    </div>
                  </div>
                  <span style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {formatCurrency(product.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
