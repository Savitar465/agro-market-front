"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Icon } from "@/components/ui";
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

type StatusFilter = "all" | OrderStatus;

const STATUS_OPTIONS: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
];

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(
        await getSalesOrders({
          from: from || undefined,
          to: to || undefined,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar pedidos");
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? orders
        : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter],
  );

  const revenue = useMemo(
    () =>
      filtered
        .filter(
          (o) => o.status !== "PENDING_PAYMENT" && o.status !== "CANCELED",
        )
        .reduce((sum, o) => sum + Number(o.total || 0), 0),
    [filtered],
  );

  const handleAdvance = async (order: OrderResponse, status: OrderStatus) => {
    setBusyId(order.id);
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: updated.status } : o,
        ),
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <h2 style={{ fontFamily: "var(--display)", fontSize: 22, margin: 0 }}>
          Supervisión de pedidos
        </h2>
        <p style={{ margin: "5px 0 0", fontSize: 14, color: "var(--muted)" }}>
          Todos los pedidos del marketplace. Filtra, supervisa y avanza su
          estado de cumplimiento.
        </p>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "flex-end",
        }}
      >
        <div>
          <label className="agro-label" htmlFor="from">
            Desde
          </label>
          <input
            id="from"
            type="date"
            className="agro-field"
            style={{ width: "auto" }}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <label className="agro-label" htmlFor="to">
            Hasta
          </label>
          <input
            id="to"
            type="date"
            className="agro-field"
            style={{ width: "auto" }}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div>
          <label className="agro-label" htmlFor="status">
            Estado
          </label>
          <select
            id="status"
            className="agro-field"
            style={{ width: "auto", minWidth: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          >
            <option value="all">Todos</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {orderStatusLabel(s)}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            {filtered.length} pedidos · ingresos
          </div>
          <div
            style={{
              fontFamily: "var(--display)",
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            {formatCurrency(revenue)}
          </div>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--muted)" }}>Cargando pedidos…</p>
      ) : error ? (
        <p style={{ color: "var(--danger)" }}>{error}</p>
      ) : (
        <div className="agro-panel" style={{ padding: 0, overflow: "hidden" }}>
          <table className="agro-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Items</th>
                <th>Total</th>
                <th>Estado</th>
                <th style={{ textAlign: "right" }}>Avanzar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => {
                const colors = orderStatusColors(o.status);
                const next = nextSellerStatuses(o.status);
                return (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>{o.orderNumber}</td>
                    <td style={{ color: "var(--muted)" }}>
                      <div>{o.user?.name ?? "—"}</div>
                      {o.user?.email ? (
                        <div style={{ fontSize: 12.5 }}>{o.user.email}</div>
                      ) : null}
                    </td>
                    <td style={{ color: "var(--muted)" }}>
                      {formatDate(o.createDateTime)}
                    </td>
                    <td>{o.itemCount}</td>
                    <td style={{ fontWeight: 600 }}>
                      {formatCurrency(o.total, o.currency)}
                    </td>
                    <td>
                      <Badge
                        color={colors.color}
                        background={colors.background}
                      >
                        {orderStatusLabel(o.status)}
                      </Badge>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: 8,
                        }}
                      >
                        {next.length === 0 ? (
                          <span style={{ fontSize: 13, color: "var(--faint)" }}>
                            —
                          </span>
                        ) : (
                          next.map((status) => (
                            <button
                              key={status}
                              type="button"
                              disabled={busyId === o.id}
                              onClick={() => handleAdvance(o, status)}
                              className="agro-btn agro-btn-sm agro-btn-outline"
                              style={{
                                opacity: busyId === o.id ? 0.5 : 1,
                                cursor:
                                  busyId === o.id ? "not-allowed" : "pointer",
                              }}
                            >
                              {status === "CANCELED" ? (
                                <Icon name="x" size={14} />
                              ) : null}
                              {orderStatusLabel(status)}
                            </button>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      padding: "32px 12px",
                      color: "var(--muted)",
                      fontSize: 14,
                    }}
                  >
                    No hay pedidos que coincidan.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
