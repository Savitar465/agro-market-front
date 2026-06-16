"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OrderDateFilter from "@/components/orders/OrderDateFilter";
import { Badge, Button, Icon, PageTitle } from "@/components/ui";
import { formatDeliveryEstimate } from "@/lib/delivery";
import { formatCurrency } from "@/lib/format";
import {
  getMyOrders,
  type OrderResponse,
  orderStatusColors,
  orderStatusLabel,
} from "@/lib/services/orders-http";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const hasDateFilter = Boolean(from || to);

  useEffect(() => {
    let active = true;
    setError(null);
    (async () => {
      try {
        const data = await getMyOrders({
          from: from || undefined,
          to: to || undefined,
        });
        if (active) setOrders(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los pedidos",
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [from, to]);

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <PageTitle>Mis pedidos</PageTitle>
        <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 14 }}>
          Historial de tus compras y el estado de cada pedido.
        </p>

        <OrderDateFilter
          from={from}
          to={to}
          onFromChange={setFrom}
          onToChange={setTo}
        />

        {error ? (
          <p style={{ marginTop: 16, fontSize: 14, color: "var(--danger)" }}>
            {error}
          </p>
        ) : null}

        {orders === null && !error ? (
          <p style={{ marginTop: 32, fontSize: 14, color: "var(--muted)" }}>
            Cargando…
          </p>
        ) : null}

        {orders && orders.length === 0 ? (
          hasDateFilter ? (
            <p style={{ marginTop: 32, color: "var(--muted)" }}>
              No hay pedidos en el rango de fechas seleccionado.
            </p>
          ) : (
            <div
              className="agro-panel"
              style={{ marginTop: 32, textAlign: "center", padding: 36 }}
            >
              <p style={{ margin: 0, color: "var(--muted)" }}>
                Todavía no tienes pedidos.
              </p>
              <Link
                href="/store"
                style={{ display: "inline-block", marginTop: 16 }}
              >
                <Button variant="primary" icon="store">
                  Explorar la tienda
                </Button>
              </Link>
            </div>
          )
        ) : null}

        <ul
          style={{
            listStyle: "none",
            margin: "24px 0 0",
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {orders?.map((order) => {
            const colors = orderStatusColors(order.status);
            return (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="agro-card"
                  style={{
                    display: "block",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--card-radius)",
                    background: "var(--surface)",
                    padding: 20,
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: 650,
                          color: "var(--ink)",
                        }}
                      >
                        Pedido {order.orderNumber}
                      </p>
                      <p
                        style={{
                          margin: "3px 0 0",
                          fontSize: 13,
                          color: "var(--muted)",
                        }}
                      >
                        {order.createDateTime
                          ? new Date(order.createDateTime).toLocaleDateString()
                          : null}{" "}
                        · {order.itemCount}{" "}
                        {order.itemCount === 1 ? "artículo" : "artículos"}
                      </p>
                      {order.status !== "CANCELED" &&
                        order.status !== "DELIVERED" &&
                        formatDeliveryEstimate(order.estimatedDeliveryAt) && (
                          <p
                            style={{
                              margin: "4px 0 0",
                              fontSize: 12.5,
                              color: "var(--primary)",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              fontWeight: 600,
                            }}
                          >
                            <Icon name="truck" size={13} />
                            Llega{" "}
                            {formatDeliveryEstimate(order.estimatedDeliveryAt)}
                          </p>
                        )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                      }}
                    >
                      <Badge
                        color={colors.color}
                        background={colors.background}
                      >
                        {orderStatusLabel(order.status)}
                      </Badge>
                      <span
                        style={{
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                          color: "var(--ink)",
                        }}
                      >
                        {formatCurrency(order.total, order.currency)}
                      </span>
                      <Icon
                        name="chevR"
                        size={16}
                        style={{ color: "var(--faint)" }}
                      />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
