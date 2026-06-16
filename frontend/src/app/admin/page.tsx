"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Icon, type IconName } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { rolesLabel } from "@/lib/roles";
import {
  type AdminOverview,
  getAdminOverview,
} from "@/lib/services/admin-http";
import {
  type OrderStatus,
  orderStatusColors,
  orderStatusLabel,
} from "@/lib/services/orders-http";

function StatCard({
  icon,
  label,
  value,
  tone,
  sub,
  delta,
}: {
  icon: IconName;
  label: string;
  value: number | string;
  tone: number;
  sub?: string;
  delta?: React.ReactNode;
}) {
  return (
    <div className="agro-panel" style={{ padding: 18 }}>
      <div
        style={{
          display: "flex",
          alignItems: "start",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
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
        {delta}
      </div>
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

function Pill({
  children,
  color,
  background,
}: {
  children: React.ReactNode;
  color: string;
  background: string;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        fontSize: 11.5,
        fontWeight: 700,
        padding: "3px 8px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        color,
        background,
      }}
    >
      {children}
    </span>
  );
}

/** Month-over-month percentage delta as a colored ▲/▼ pill. */
function GrowthPill({ pct }: { pct: number | null }) {
  if (pct === null) {
    return (
      <Pill color="var(--accent-ink)" background="var(--accent)">
        Nuevo
      </Pill>
    );
  }
  if (pct === 0) {
    return (
      <Pill color="var(--muted)" background="var(--surface-2)">
        ± 0%
      </Pill>
    );
  }
  const up = pct > 0;
  return (
    <Pill
      color={up ? "var(--primary)" : "var(--danger)"}
      background={up ? "var(--primary-soft)" : "oklch(95% 0.04 25)"}
    >
      {up ? "▲" : "▼"} {Math.abs(pct)}%
    </Pill>
  );
}

/** "+N este mes" pill for cumulative counts (new producers / buyers). */
function CountPill({ count }: { count: number }) {
  if (count <= 0) {
    return (
      <Pill color="var(--muted)" background="var(--surface-2)">
        sin altas
      </Pill>
    );
  }
  return (
    <Pill color="var(--primary)" background="var(--primary-soft)">
      +{count} este mes
    </Pill>
  );
}

function relativeDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const ORDER_STATUS_ORDER: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
];

function OrdersByStatusChart({
  byStatus,
}: {
  byStatus: Record<OrderStatus, number>;
}) {
  const max = Math.max(1, ...Object.values(byStatus));
  return (
    <div className="agro-panel">
      <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>
        Pedidos por estado
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {ORDER_STATUS_ORDER.map((status) => {
          const count = byStatus[status] ?? 0;
          const colors = orderStatusColors(status);
          return (
            <div key={status}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  marginBottom: 5,
                }}
              >
                <span style={{ color: "var(--muted)" }}>
                  {orderStatusLabel(status)}
                </span>
                <span style={{ fontWeight: 600 }}>{count}</span>
              </div>
              <div
                style={{
                  height: 8,
                  borderRadius: 999,
                  background: "var(--surface-2)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${(count / max) * 100}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: colors.color,
                    minWidth: count > 0 ? 6 : 0,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivityPanel({
  title,
  icon,
  href,
  hrefLabel,
  children,
}: {
  title: string;
  icon: IconName;
  href: string;
  hrefLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="agro-panel" style={{ padding: 0, overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "15px 18px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          <Icon name={icon} size={17} />
          {title}
        </span>
        <Link href={href} className="agro-textlink" style={{ fontSize: 13 }}>
          {hrefLabel}
        </Link>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>{children}</div>
    </div>
  );
}

function Row({
  primary,
  secondary,
  right,
}: {
  primary: React.ReactNode;
  secondary: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        padding: "12px 18px",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: 14,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {primary}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{secondary}</div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>{right}</div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAdminOverview()
      .then((overview) => {
        if (active) setData(overview);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : "Error al cargar");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p style={{ color: "var(--muted)" }}>Cargando panel…</p>;
  }
  if (error || !data) {
    return <p style={{ color: "var(--danger)" }}>{error ?? "Sin datos"}</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* KPIs del mes con crecimiento mensual */}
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
          label="GMV del mes"
          value={formatCurrency(data.monthly.gmv.current)}
          tone={40}
          sub={`Mes anterior: ${formatCurrency(data.monthly.gmv.previous)}`}
          delta={<GrowthPill pct={data.monthly.gmv.deltaPct} />}
        />
        <StatCard
          icon="clipboard"
          label="Pedidos del mes"
          value={data.monthly.orders.current}
          tone={75}
          sub={`Mes anterior: ${data.monthly.orders.previous}`}
          delta={<GrowthPill pct={data.monthly.orders.deltaPct} />}
        />
        <StatCard
          icon="store"
          label="Productores"
          value={data.sellers.total}
          tone={150}
          sub={`${data.sellers.verified} verif. · ${data.sellers.pending} pend.`}
          delta={<CountPill count={data.monthly.newProducers.current} />}
        />
        <StatCard
          icon="user"
          label="Compradores"
          value={data.users.consumers}
          tone={250}
          sub={`${data.users.total} usuarios en total`}
          delta={<CountPill count={data.monthly.newBuyers.current} />}
        />
      </div>

      {/* Totales acumulados */}
      <div
        className="agro-stat-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 14,
        }}
      >
        <StatCard
          icon="box"
          label="Productos"
          value={data.products.total}
          tone={150}
          sub={`${data.products.published} publicados · ${data.products.suspended} suspendidos`}
        />
        <StatCard
          icon="clipboard"
          label="Pedidos totales"
          value={data.orders.total}
          tone={75}
          sub={`${data.orders.byStatus.PAID ?? 0} pagados`}
        />
        <StatCard
          icon="tag"
          label="Ingresos totales"
          value={formatCurrency(data.orders.revenue)}
          tone={40}
          sub="Histórico de pedidos pagados"
        />
        <StatCard
          icon="user"
          label="Usuarios"
          value={data.users.total}
          tone={250}
          sub={`${data.users.active} activos · ${data.users.suspended} suspendidos`}
        />
      </div>

      <div
        className="agro-2col"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
        }}
      >
        <OrdersByStatusChart byStatus={data.orders.byStatus} />

        <div className="agro-panel">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              margin: "0 0 16px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              Catálogo y productores
            </h3>
            <Link
              href="/admin/sellers"
              className="agro-textlink"
              style={{ fontSize: 13 }}
            >
              Gestionar productores
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <SupervisionRow
              label="Productores verificados"
              value={data.sellers.verified}
              tone="var(--primary)"
            />
            <SupervisionRow
              label="Pendientes de verificación"
              value={data.sellers.pending}
              tone="var(--accent-ink)"
            />
            <SupervisionRow
              label="Productos publicados"
              value={data.products.published}
              tone="var(--primary)"
            />
            <SupervisionRow
              label="Productos suspendidos"
              value={data.products.suspended}
              tone="var(--danger)"
            />
            <SupervisionRow
              label="Sin stock"
              value={data.products.outOfStock}
              tone="var(--accent-ink)"
            />
            <SupervisionRow
              label="Consumidores"
              value={data.users.consumers}
              tone="var(--muted)"
            />
          </div>
        </div>
      </div>

      <div
        className="agro-2col"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
        }}
      >
        <ActivityPanel
          title="Pedidos recientes"
          icon="clipboard"
          href="/admin/orders"
          hrefLabel="Ver pedidos"
        >
          {data.recentOrders.length === 0 ? (
            <Empty>Sin pedidos todavía.</Empty>
          ) : (
            data.recentOrders.map((o) => {
              const colors = orderStatusColors(o.status);
              return (
                <Row
                  key={o.id}
                  primary={o.orderNumber}
                  secondary={`${o.buyerName ?? "Cliente"} · ${relativeDate(o.createDateTime)}`}
                  right={
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: 4,
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: 13.5 }}>
                        {formatCurrency(o.total, o.currency)}
                      </span>
                      <Badge
                        color={colors.color}
                        background={colors.background}
                      >
                        {orderStatusLabel(o.status)}
                      </Badge>
                    </div>
                  }
                />
              );
            })
          )}
        </ActivityPanel>

        <ActivityPanel
          title="Usuarios recientes"
          icon="user"
          href="/admin/users"
          hrefLabel="Ver usuarios"
        >
          {data.recentUsers.length === 0 ? (
            <Empty>Sin usuarios todavía.</Empty>
          ) : (
            data.recentUsers.map((u) => (
              <Row
                key={u.id}
                primary={u.name}
                secondary={`@${u.username} · ${rolesLabel(u.roles)}`}
                right={
                  u.isActive ? (
                    <Badge icon="check">Activo</Badge>
                  ) : (
                    <Badge
                      color="var(--danger)"
                      background="oklch(95% 0.04 25)"
                    >
                      Suspendido
                    </Badge>
                  )
                }
              />
            ))
          )}
        </ActivityPanel>
      </div>

      <ActivityPanel
        title="Productos recientes"
        icon="box"
        href="/admin/products"
        hrefLabel="Ver productos"
      >
        {data.recentProducts.length === 0 ? (
          <Empty>Sin productos todavía.</Empty>
        ) : (
          data.recentProducts.map((p) => (
            <Row
              key={p.id}
              primary={p.name}
              secondary={`${p.sellerName ?? "Sin vendedor"} · ${relativeDate(p.createDateTime)}`}
              right={
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {formatCurrency(p.price)}
                  </span>
                  {p.status === "PUBLISHED" ? (
                    <Badge>Publicado</Badge>
                  ) : (
                    <Badge
                      color="var(--danger)"
                      background="oklch(95% 0.04 25)"
                    >
                      Suspendido
                    </Badge>
                  )}
                </div>
              }
            />
          ))
        )}
      </ActivityPanel>
    </div>
  );
}

function SupervisionRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: 14,
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: tone,
          }}
        />
        <span style={{ color: "var(--muted)" }}>{label}</span>
      </span>
      <span style={{ fontWeight: 700, fontFamily: "var(--display)" }}>
        {value}
      </span>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        padding: "28px 18px",
        textAlign: "center",
        color: "var(--muted)",
        fontSize: 14,
      }}
    >
      {children}
    </div>
  );
}
