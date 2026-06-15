"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Badge, Button, Icon, PageTitle } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import {
  confirmMockPayment,
  getPaymentStatus,
  type PaymentStatusResult,
} from "@/lib/services/payments-http";

/**
 * Simulated hosted-checkout page used when the backend runs without Stripe
 * credentials (mock mode). It stands in for Stripe's hosted payment page so the
 * full pay -> confirm -> receipt flow works end to end in development.
 */
function MockPay() {
  const router = useRouter();
  const params = useSearchParams();
  const paymentId = params.get("payment");
  const [payment, setPayment] = useState<PaymentStatusResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!paymentId) {
      setError("Falta la referencia de pago.");
      return;
    }
    getPaymentStatus(paymentId)
      .then((status) => {
        if (status.status === "PAID") {
          router.replace(`/checkout/success?payment=${paymentId}`);
        } else {
          setPayment(status);
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Pago no encontrado"),
      );
  }, [paymentId, router]);

  const handlePay = async () => {
    if (!paymentId) return;
    setPaying(true);
    setError(null);
    try {
      await confirmMockPayment(paymentId);
      router.push(`/checkout/success?payment=${paymentId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "El pago falló");
      setPaying(false);
    }
  };

  if (error) {
    return (
      <div className="agro-wrap" style={{ padding: "60px 0" }}>
        <div style={{ maxWidth: 440, margin: "0 auto", textAlign: "center" }}>
          <p style={{ color: "var(--danger)", fontSize: 15 }}>{error}</p>
          <Link
            href="/cart"
            className="agro-textlink"
            style={{ justifyContent: "center", marginTop: 14 }}
          >
            <Icon name="arrowL" size={14} />
            Volver al carrito
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ maxWidth: 440, margin: "0 auto" }}>
        <div className="agro-panel" style={{ textAlign: "center" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: 12,
            }}
          >
            <Badge color="var(--accent-ink)" background="var(--accent)">
              Pago simulado (modo mock)
            </Badge>
          </div>
          <PageTitle style={{ fontSize: 26 }}>Confirma tu pago</PageTitle>
          <p
            style={{
              marginTop: 8,
              color: "var(--muted)",
              fontSize: 14,
            }}
          >
            Importe a pagar:{" "}
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>
              {payment ? formatCurrency(payment.amount, payment.currency) : "…"}
            </span>
          </p>
          <Button
            size="lg"
            full
            icon="check"
            onClick={handlePay}
            disabled={paying || !payment}
            style={{ marginTop: 20 }}
          >
            {paying ? "Procesando…" : "Pagar ahora"}
          </Button>
          <Link href="/cart" style={{ display: "block", marginTop: 10 }}>
            <Button variant="outline" full>
              Cancelar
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
      <MockPay />
    </Suspense>
  );
}
