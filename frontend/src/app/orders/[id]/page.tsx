"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Badge, Icon, ImageTile, PageTitle } from "@/components/ui";
import { formatDeliveryEstimate } from "@/lib/delivery";
import { formatCurrency } from "@/lib/format";
import {
  getOrder,
  type OrderResponse,
  type OrderStatus,
  orderStatusColors,
  orderStatusLabel,
} from "@/lib/services/orders-http";

// Visual progress for the fulfillment lifecycle (canceled orders skip this).
const TIMELINE: OrderStatus[] = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

function StatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "CANCELED" || status === "PENDING_PAYMENT") {
    return null;
  }
  const currentIndex = TIMELINE.indexOf(status);

  return (
    <ol
      style={{
        listStyle: "none",
        margin: "24px 0 0",
        padding: 0,
        display: "flex",
        alignItems: "center",
      }}
    >
      {TIMELINE.map((step, index) => {
        const reached = index <= currentIndex;
        const isLast = index === TIMELINE.length - 1;
        return (
          <li
            key={step}
            style={{
              display: "flex",
              flex: isLast ? "0 0 auto" : 1,
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  display: "flex",
                  height: 32,
                  width: 32,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  background: reached ? "var(--primary)" : "var(--surface-2)",
                  color: reached ? "var(--primary-ink)" : "var(--muted)",
                  border: reached ? "none" : "1px solid var(--border)",
                }}
              >
                {reached ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <span
                style={{
                  marginTop: 6,
                  width: 80,
                  textAlign: "center",
                  fontSize: 12,
                  color: reached ? "var(--ink)" : "var(--muted)",
                }}
              >
                {orderStatusLabel(step)}
              </span>
            </div>
            {!isLast && (
              <div
                style={{
                  margin: "0 4px",
                  height: 2,
                  flex: 1,
                  alignSelf: "flex-start",
                  marginTop: 15,
                  background:
                    index < currentIndex ? "var(--primary)" : "var(--border)",
                }}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getOrder(id);
        if (active) setOrder(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar el pedido",
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <div style={{ maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
          <p style={{ color: "var(--danger)" }}>{error}</p>
          <Link
            href="/orders"
            className="agro-textlink"
            style={{ marginTop: 16, display: "inline-block" }}
          >
            Volver a mis pedidos
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <p style={{ textAlign: "center", color: "var(--muted)" }}>Cargando…</p>
      </div>
    );
  }

  const colors = orderStatusColors(order.status);
  const shipping = order.shipping;
  const hasShipping =
    shipping && (shipping.address || shipping.firstName || shipping.email);
  // ETA is only meaningful while the order is still on its way.
  const etaLabel =
    order.status !== "CANCELED" && order.status !== "DELIVERED"
      ? formatDeliveryEstimate(order.estimatedDeliveryAt)
      : null;

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <Link
          href="/orders"
          className="agro-textlink"
          style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
        >
          <Icon name="chevL" size={15} /> Mis pedidos
        </Link>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <PageTitle>Pedido {order.orderNumber}</PageTitle>
          <Badge color={colors.color} background={colors.background}>
            {orderStatusLabel(order.status)}
          </Badge>
        </div>

        <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--muted)" }}>
          Realizado el{" "}
          {order.createDateTime
            ? new Date(order.createDateTime).toLocaleString()
            : "—"}
          {order.paidAt
            ? ` · Pagado el ${new Date(order.paidAt).toLocaleString()}`
            : null}
        </p>

        <StatusTimeline status={order.status} />

        {etaLabel && (
          <div
            style={{
              marginTop: 24,
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "var(--primary-soft)",
              borderRadius: 12,
              padding: "12px 16px",
            }}
          >
            <Icon name="truck" size={20} style={{ color: "var(--primary)" }} />
            <span style={{ fontSize: 14 }}>
              Entrega estimada:{" "}
              <b style={{ color: "var(--ink)" }}>{etaLabel}</b>
            </span>
          </div>
        )}

        <h2
          style={{
            margin: "32px 0 16px",
            fontFamily: "var(--display)",
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          Artículos
        </h2>
        <ul
          className="agro-panel"
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            overflow: "hidden",
          }}
        >
          {order.items?.map((item, index) => (
            <li
              key={item.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: 16,
                borderTop: index === 0 ? "none" : "1px solid var(--border)",
              }}
            >
              <div style={{ width: 64, flexShrink: 0 }}>
                <ImageTile
                  src={item.image}
                  alt={item.productName}
                  glyph="box"
                  ratio="1 / 1"
                  rounded={10}
                />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  className="agro-clamp-1"
                  style={{
                    margin: 0,
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--ink)",
                  }}
                >
                  {item.productName}
                </p>
                <p
                  style={{
                    margin: "3px 0 0",
                    fontSize: 13,
                    color: "var(--muted)",
                  }}
                >
                  {item.quantity} ×{" "}
                  {formatCurrency(item.unitPrice, order.currency)}
                </p>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  color: "var(--ink)",
                }}
              >
                {formatCurrency(item.totalPrice, order.currency)}
              </p>
            </li>
          ))}
        </ul>

        <dl
          className="agro-panel"
          style={{
            margin: "16px 0 0",
            fontSize: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <dt style={{ color: "var(--muted)" }}>Subtotal</dt>
            <dd style={{ margin: 0, color: "var(--ink)" }}>
              {formatCurrency(order.subtotal, order.currency)}
            </dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <dt style={{ color: "var(--muted)" }}>Envío</dt>
            <dd style={{ margin: 0, color: "var(--ink)" }}>Gratis</dd>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid var(--border)",
              paddingTop: 10,
              fontSize: 16,
              fontWeight: 700,
            }}
          >
            <dt style={{ color: "var(--ink)" }}>Total</dt>
            <dd style={{ margin: 0, color: "var(--ink)" }}>
              {formatCurrency(order.total, order.currency)}
            </dd>
          </div>
        </dl>

        {hasShipping ? (
          <section
            className="agro-panel"
            style={{ margin: "16px 0 0", fontSize: 14 }}
          >
            <h3
              style={{
                margin: "0 0 12px",
                fontSize: 16,
                fontWeight: 650,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon
                name="truck"
                size={18}
                style={{ color: "var(--primary)" }}
              />{" "}
              Envío
            </h3>
            <p style={{ margin: 0, color: "var(--muted)" }}>
              {[shipping?.firstName, shipping?.lastName]
                .filter(Boolean)
                .join(" ")}
              {shipping?.address ? `, ${shipping.address}` : ""}
              {shipping?.city ? `, ${shipping.city}` : ""}
              {shipping?.postalCode ? ` ${shipping.postalCode}` : ""}
            </p>
            {shipping?.email ? (
              <p style={{ margin: "4px 0 0", color: "var(--faint)" }}>
                {shipping.email}
              </p>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
