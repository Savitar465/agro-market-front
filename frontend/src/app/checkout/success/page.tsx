"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button, Icon, PageTitle } from "@/components/ui";
import { formatDeliveryEstimate } from "@/lib/delivery";
import { formatCurrency } from "@/lib/format";
import { getOrder } from "@/lib/services/orders-http";
import {
  getPaymentStatus,
  type PaymentStatusResult,
} from "@/lib/services/payments-http";
import { useStore } from "@/lib/store";

type Shipping = {
  email?: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  city?: string;
  postalCode?: string;
};

function readShipping(paymentId: string): Shipping | null {
  try {
    const raw = sessionStorage.getItem(`shipping_${paymentId}`);
    return raw ? (JSON.parse(raw) as Shipping) : null;
  } catch {
    return null;
  }
}

function Confirmation() {
  const params = useSearchParams();
  const paymentId = params.get("payment");
  const { refreshCart, refreshProducts } = useStore();
  const [payment, setPayment] = useState<PaymentStatusResult | null>(null);
  const [shipping, setShipping] = useState<Shipping | null>(null);
  const [eta, setEta] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const finalizedRef = useRef(false);

  useEffect(() => {
    if (!paymentId) {
      setError("Falta la referencia de pago.");
      return;
    }

    setShipping(readShipping(paymentId));

    let active = true;
    const check = async () => {
      try {
        const status = await getPaymentStatus(paymentId);
        if (!active) return;
        setPayment(status);
        // Cash-on-delivery orders are committed immediately (payment stays
        // PENDING until the courier collects), so they count as confirmed too.
        const settled = status.status === "PAID" || status.method === "cash";
        if (settled && !finalizedRef.current) {
          finalizedRef.current = true;
          // The purchased cart is closed server-side; sync local state.
          await refreshCart();
          await refreshProducts();
          clearInterval(timer);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Pago no encontrado");
          clearInterval(timer);
        }
      }
    };

    const timer = setInterval(check, 2500);
    void check();

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [paymentId, refreshCart, refreshProducts]);

  // Pull the order's stamped delivery ETA once we know which order it is.
  useEffect(() => {
    const orderId = payment?.orderId;
    if (!orderId) return;
    let active = true;
    getOrder(orderId)
      .then((order) => {
        if (active) setEta(formatDeliveryEstimate(order.estimatedDeliveryAt));
      })
      .catch(() => {
        /* ETA is supplementary; ignore load errors */
      });
    return () => {
      active = false;
    };
  }, [payment?.orderId]);

  if (error) {
    return (
      <div className="agro-wrap" style={{ padding: "60px 0" }}>
        <div style={{ maxWidth: 440, margin: "0 auto", textAlign: "center" }}>
          <PageTitle style={{ fontSize: 26 }}>Pedido</PageTitle>
          <p style={{ marginTop: 8, color: "var(--danger)", fontSize: 15 }}>
            {error}
          </p>
          <Link
            href="/store"
            className="agro-textlink"
            style={{ justifyContent: "center", marginTop: 14 }}
          >
            <Icon name="arrowL" size={14} />
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  const isCash = payment?.method === "cash";
  const confirmed = payment != null && (payment.status === "PAID" || isCash);

  if (!confirmed) {
    return (
      <div className="agro-wrap" style={{ padding: "60px 0" }}>
        <div style={{ maxWidth: 440, margin: "0 auto", textAlign: "center" }}>
          <div
            className="animate-spin"
            style={{
              width: 48,
              height: 48,
              borderRadius: 999,
              border: "3px solid var(--border)",
              borderTopColor: "var(--primary)",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ color: "var(--muted)", fontSize: 15 }}>
            Confirmando tu pago…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="agro-wrap" style={{ padding: "40px 0 60px" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
        <span
          style={{
            width: 76,
            height: 76,
            borderRadius: 999,
            background: "var(--primary-soft)",
            color: "var(--primary)",
            display: "grid",
            placeItems: "center",
            margin: "0 auto",
          }}
        >
          <Icon name="check" size={40} stroke={2.4} />
        </span>
        <PageTitle style={{ margin: "20px 0 8px" }}>
          ¡Pedido confirmado!
        </PageTitle>
        <p
          style={{
            color: "var(--muted)",
            fontSize: 15,
            lineHeight: 1.6,
            margin: 0,
          }}
        >
          {isCash
            ? "Tu pedido fue registrado. Pagás en efectivo al recibirlo."
            : "Gracias por tu compra. Hemos registrado la confirmación."}
        </p>

        <div
          className="agro-panel"
          style={{
            marginTop: 28,
            textAlign: "left",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            fontSize: 14,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--muted)" }}>Referencia del pedido</span>
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>
              {payment.paymentId}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--muted)" }}>
              {isCash ? "Monto a pagar" : "Monto pagado"}
            </span>
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>
              {formatCurrency(payment.amount, payment.currency)}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--muted)" }}>Método de pago</span>
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>
              {payment.method === "qr"
                ? "QR"
                : payment.method === "cash"
                  ? "Efectivo contra entrega"
                  : "Tarjeta"}
            </span>
          </div>
          {payment.paidAt && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--muted)" }}>Pagado el</span>
              <span style={{ fontWeight: 600, color: "var(--ink)" }}>
                {new Date(payment.paidAt).toLocaleString()}
              </span>
            </div>
          )}
          {eta && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--muted)" }}>Entrega estimada</span>
              <span style={{ fontWeight: 600, color: "var(--primary)" }}>
                {eta}
              </span>
            </div>
          )}
          {shipping && (shipping.address || shipping.firstName) && (
            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: 12,
              }}
            >
              <span style={{ color: "var(--muted)" }}>Envío a</span>
              <p
                style={{
                  margin: "4px 0 0",
                  fontWeight: 600,
                  color: "var(--ink)",
                }}
              >
                {[shipping.firstName, shipping.lastName]
                  .filter(Boolean)
                  .join(" ")}
                {shipping.address ? `, ${shipping.address}` : ""}
                {shipping.city ? `, ${shipping.city}` : ""}
                {shipping.postalCode ? ` ${shipping.postalCode}` : ""}
              </p>
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          {payment.orderId && (
            <Link href={`/orders/${payment.orderId}`}>
              <Button variant="outline" size="lg" icon="clipboard">
                Ver pedido
              </Button>
            </Link>
          )}
          <Link href="/store">
            <Button size="lg" iconRight="arrowR">
              Seguir comprando
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div
          className="agro-wrap"
          style={{
            padding: "60px 0",
            textAlign: "center",
            color: "var(--muted)",
          }}
        >
          Cargando…
        </div>
      }
    >
      <Confirmation />
    </Suspense>
  );
}
