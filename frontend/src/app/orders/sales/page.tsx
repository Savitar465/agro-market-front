"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import DemandPanel from "@/components/orders/DemandPanel";
import OrderDateFilter from "@/components/orders/OrderDateFilter";
import { Badge, Button, PageTitle } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import {
  getSalesOrders,
  nextSellerStatuses,
  type OrderResponse,
  type OrderStatus,
  orderStatusColors,
  orderStatusLabel,
  updateOrderStatus,
} from "@/lib/services/orders-http";

function SalesContent() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const hasDateFilter = Boolean(from || to);

  useEffect(() => {
    let active = true;
    setError(null);
    (async () => {
      try {
        const data = await getSalesOrders({
          from: from || undefined,
          to: to || undefined,
        });
        if (active) setOrders(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las ventas",
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [from, to]);

  const advance = async (orderId: string, status: OrderStatus) => {
    setBusyId(orderId);
    setError(null);
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((prev) =>
        (prev ?? []).map((o) => (o.id === orderId ? updated : o)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <PageTitle>Pedidos recibidos</PageTitle>
        <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 14 }}>
          Gestiona el estado de los pedidos que incluyen tus productos.
        </p>

        <OrderDateFilter
          from={from}
          to={to}
          onFromChange={setFrom}
          onToChange={setTo}
        />

        <div style={{ marginTop: 20 }}>
          <DemandPanel from={from} to={to} />
        </div>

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
          <p style={{ marginTop: 32, color: "var(--muted)" }}>
            {hasDateFilter
              ? "No hay ventas en el rango de fechas seleccionado."
              : "Aún no has recibido pedidos."}
          </p>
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
            const actions = nextSellerStatuses(order.status);
            const colors = orderStatusColors(order.status);
            return (
              <li key={order.id} className="agro-panel">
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
                        ? new Date(order.createDateTime).toLocaleString()
                        : null}{" "}
                      · {order.user?.name ?? order.user?.email ?? "Cliente"}
                    </p>
                  </div>
                  <Badge color={colors.color} background={colors.background}>
                    {orderStatusLabel(order.status)}
                  </Badge>
                </div>

                <ul
                  style={{
                    listStyle: "none",
                    margin: "14px 0 0",
                    padding: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    fontSize: 14,
                    color: "var(--muted)",
                  }}
                >
                  {order.items?.map((item) => (
                    <li
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <span>
                        {item.quantity} × {item.productName}
                      </span>
                      <span style={{ whiteSpace: "nowrap" }}>
                        {formatCurrency(item.totalPrice, order.currency)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div
                  style={{
                    marginTop: 16,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    borderTop: "1px solid var(--border)",
                    paddingTop: 14,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 650,
                      color: "var(--ink)",
                    }}
                  >
                    Total: {formatCurrency(order.total, order.currency)}
                  </span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {actions.map((status) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={status === "CANCELED" ? "danger" : "primary"}
                        disabled={busyId === order.id}
                        onClick={() => advance(order.id, status)}
                      >
                        {status === "CANCELED"
                          ? "Cancelar"
                          : `Marcar ${orderStatusLabel(status)}`}
                      </Button>
                    ))}
                    {actions.length === 0 ? (
                      <span style={{ fontSize: 14, color: "var(--faint)" }}>
                        Sin acciones
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function SalesOrdersPage() {
  return (
    <RequireAuth roles={["seller", "admin"]}>
      <SalesContent />
    </RequireAuth>
  );
}
