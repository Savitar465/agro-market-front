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
      <div
        className="agro-stat-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 14,
        }}
      >
        <StatCard
          icon="user"
          label="Usuarios"
          value={data.users.total}
          tone={250}
          sub={`${data.users.active} activos · ${data.users.suspended} suspendidos`}
        />
        <StatCard
          icon="box"
          label="Productos"
          value={data.products.total}
          tone={150}
          sub={`${data.products.published} publicados · ${data.products.suspended} suspendidos`}
        />
        <StatCard
          icon="clipboard"
          label="Pedidos"
          value={data.orders.total}
          tone={75}
          sub={`${data.orders.byStatus.PAID ?? 0} pagados`}
        />
        <StatCard
          icon="tag"
          label="Ingresos"
          value={formatCurrency(data.orders.revenue)}
          tone={40}
          sub="Pedidos pagados"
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
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>
            Catálogo y vendedores
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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
              label="Vendedores registrados"
              value={data.sellers.total}
              tone="oklch(45% 0.12 250)"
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
