"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { forwardRef, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import QrCode from "@/components/payments/QrCode";
import type { IconName } from "@/components/ui";
import { Badge, Button, Icon, ImageTile, PageTitle } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import {
  type CheckoutSessionResult,
  confirmMockPayment,
  createCheckoutSession,
  getPaymentStatus,
  type PaymentMethod,
} from "@/lib/services/payments-http";
import { useStore } from "@/lib/store";

type ShippingForm = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
};

/** Persists shipping details so the confirmation page can show them on the receipt. */
function storeShipping(paymentId: string, shipping: ShippingForm) {
  try {
    sessionStorage.setItem(`shipping_${paymentId}`, JSON.stringify(shipping));
  } catch {
    // sessionStorage may be unavailable (private mode); receipt simply omits it.
  }
}

export default function Page() {
  const router = useRouter();
  const { cart, cartTotal } = useStore();
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [session, setSession] = useState<CheckoutSessionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShippingForm>();

  // While a QR payment is pending, poll until the backend marks it PAID
  // (the buyer pays on another device), then move to the confirmation page.
  useEffect(() => {
    if (!session || session.method !== "qr") {
      return;
    }

    let active = true;
    const timer = setInterval(async () => {
      try {
        const status = await getPaymentStatus(session.paymentId);
        if (!active) return;
        if (status.status === "PAID") {
          clearInterval(timer);
          router.push(`/checkout/success?payment=${session.paymentId}`);
        } else if (status.status === "FAILED" || status.status === "CANCELED") {
          clearInterval(timer);
          setError("El pago no se completó. Inténtalo de nuevo.");
          setSession(null);
        }
      } catch {
        // Transient errors are ignored; the next tick retries.
      }
    }, 2500);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [session, router]);

  if (cart.length === 0 && !session) {
    return (
      <div
        className="agro-wrap"
        style={{ padding: "60px 0", textAlign: "center" }}
      >
        <div style={{ maxWidth: 420, margin: "0 auto" }}>
          <span
            style={{
              width: 72,
              height: 72,
              borderRadius: 999,
              background: "var(--primary-soft)",
              color: "var(--primary)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto",
            }}
          >
            <Icon name="cart" size={34} />
          </span>
          <PageTitle style={{ margin: "20px 0 8px" }}>
            Finalizar compra
          </PageTitle>
          <p
            style={{
              color: "var(--muted)",
              fontSize: 15,
              margin: "0 0 22px",
            }}
          >
            No hay productos en tu carrito.
          </p>
          <Link href="/store">
            <Button size="lg" iconRight="arrowR">
              Explorar productos
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = handleSubmit(async (shipping) => {
    setError(null);
    try {
      const result = await createCheckoutSession(method, shipping);
      storeShipping(result.paymentId, shipping);

      if (method === "qr") {
        // Stay here and render the QR; the polling effect handles completion.
        setSession(result);
        return;
      }

      // Cash on delivery: the order is already committed server-side; go
      // straight to the confirmation page (no online payment step).
      if (method === "cash") {
        router.push(`/checkout/success?payment=${result.paymentId}`);
        return;
      }

      // Card: hand off to the hosted payment page (Stripe) or, in mock mode,
      // the local simulated-payment screen.
      if (result.mock) {
        router.push(`/checkout/pay?payment=${result.paymentId}`);
      } else {
        window.location.href = result.url;
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo iniciar el pago",
      );
    }
  });

  const handleMockPay = async () => {
    if (!session) return;
    try {
      await confirmMockPayment(session.paymentId);
      router.push(`/checkout/success?payment=${session.paymentId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo confirmar el pago",
      );
    }
  };

  if (session && session.method === "qr") {
    return (
      <QrPaymentPanel
        session={session}
        onCancel={() => setSession(null)}
        onMockPay={handleMockPay}
      />
    );
  }

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <Link
        href="/store"
        className="agro-textlink"
        style={{ marginBottom: 14, fontSize: 13 }}
      >
        <Icon name="arrowL" size={16} />
        Seguir comprando
      </Link>
      <PageTitle style={{ margin: "8px 0 24px" }}>Finalizar compra</PageTitle>

      <form
        onSubmit={onSubmit}
        className="agro-2col"
        style={{
          display: "grid",
          gridTemplateColumns: "1.5fr 1fr",
          gap: 28,
          alignItems: "start",
        }}
      >
        {/* Left: shipping + payment method */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <section className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon name="user" size={18} style={{ color: "var(--primary)" }} />
              Información de contacto
            </h3>
            <div>
              <label htmlFor="email" className="agro-label">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="agro-field"
                {...register("email", {
                  required: "El correo es obligatorio",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Correo inválido",
                  },
                })}
              />
              {errors.email && (
                <p
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: "var(--danger)",
                  }}
                >
                  {errors.email.message}
                </p>
              )}
            </div>
          </section>

          <section className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon
                name="truck"
                size={18}
                style={{ color: "var(--primary)" }}
              />
              Datos de entrega
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 14,
              }}
            >
              <Field
                label="Nombre"
                id="firstName"
                error={errors.firstName?.message}
                {...register("firstName", { required: "Requerido" })}
              />
              <Field
                label="Apellido"
                id="lastName"
                error={errors.lastName?.message}
                {...register("lastName", { required: "Requerido" })}
              />
              <div style={{ gridColumn: "1 / -1" }}>
                <Field
                  label="Dirección"
                  id="address"
                  error={errors.address?.message}
                  {...register("address", { required: "Requerido" })}
                />
              </div>
              <Field
                label="Ciudad"
                id="city"
                error={errors.city?.message}
                {...register("city", { required: "Requerido" })}
              />
              <Field
                label="Código postal"
                id="postalCode"
                error={errors.postalCode?.message}
                {...register("postalCode", { required: "Requerido" })}
              />
            </div>
          </section>

          <section className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon name="tag" size={18} style={{ color: "var(--primary)" }} />
              Método de pago
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <MethodOption
                value="card"
                icon="tag"
                checked={method === "card"}
                onChange={() => setMethod("card")}
                title="Tarjeta de crédito o débito"
                description="Pago seguro con tarjeta vía Stripe."
              />
              <MethodOption
                value="qr"
                icon="tag"
                checked={method === "qr"}
                onChange={() => setMethod("qr")}
                title="Pago con QR"
                description="Escanea un código QR para pagar desde tu teléfono."
              />
              <MethodOption
                value="cash"
                icon="truck"
                checked={method === "cash"}
                onChange={() => setMethod("cash")}
                title="Efectivo contra entrega"
                description="Pagás en efectivo al recibir tu pedido."
              />
            </div>
          </section>
        </div>

        {/* Right: order summary */}
        <aside style={{ position: "sticky", top: 90 }}>
          <div className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 14px",
              }}
            >
              Resumen del pedido
            </h3>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                maxHeight: 280,
                overflowY: "auto",
                marginBottom: 14,
              }}
            >
              {cart.map((item) => {
                const unitPrice = Number(item.product?.price ?? 0);
                return (
                  <div
                    key={item.itemId}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      fontSize: 13.5,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        flexShrink: 0,
                        borderRadius: 8,
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      <ImageTile
                        src={item.product?.image}
                        alt={item.product?.name ?? "Producto"}
                        glyph="leaf"
                        ratio="1 / 1"
                        rounded={8}
                      />
                      <span
                        style={{
                          position: "absolute",
                          top: -6,
                          right: -6,
                          minWidth: 20,
                          height: 20,
                          padding: "0 5px",
                          borderRadius: 999,
                          background: "var(--primary)",
                          color: "var(--primary-ink)",
                          fontSize: 11,
                          fontWeight: 700,
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        {item.quantity}
                      </span>
                    </div>
                    <span
                      className="agro-clamp-1"
                      style={{ flex: 1, minWidth: 0 }}
                    >
                      {item.product?.name}
                    </span>
                    <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                      {formatCurrency(unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: 14,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                fontSize: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted)" }}>Subtotal</span>
                <span style={{ fontWeight: 600 }}>
                  {formatCurrency(cartTotal)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted)" }}>Envío</span>
                <span style={{ fontWeight: 600, color: "var(--primary)" }}>
                  Gratis
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginTop: 6,
                  paddingTop: 12,
                  borderTop: "1px solid var(--border)",
                }}
              >
                <b style={{ fontSize: 16 }}>Total</b>
                <b style={{ fontFamily: "var(--display)", fontSize: 24 }}>
                  {formatCurrency(cartTotal)}
                </b>
              </div>
            </div>

            {error && (
              <p
                style={{
                  marginTop: 12,
                  fontSize: 13,
                  color: "var(--danger)",
                }}
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              full
              disabled={isSubmitting}
              icon={method === "qr" ? "tag" : "check"}
              style={{ marginTop: 16 }}
            >
              {isSubmitting
                ? "Procesando…"
                : method === "qr"
                  ? "Generar QR de pago"
                  : method === "cash"
                    ? "Confirmar pedido"
                    : "Pagar ahora"}
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function QrPaymentPanel({
  session,
  onCancel,
  onMockPay,
}: {
  session: CheckoutSessionResult;
  onCancel: () => void;
  onMockPay: () => void;
}) {
  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div style={{ maxWidth: 440, margin: "0 auto", textAlign: "center" }}>
        <div className="agro-panel">
          <PageTitle style={{ fontSize: 26 }}>Escanea para pagar</PageTitle>
          <p
            style={{
              marginTop: 8,
              color: "var(--muted)",
              fontSize: 14,
              lineHeight: 1.6,
            }}
          >
            Escanea este código QR con tu teléfono para pagar{" "}
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>
              {formatCurrency(session.amount, session.currency)}
            </span>
            . Esta página se actualiza automáticamente cuando se confirme el
            pago.
          </p>
          <div
            style={{
              marginTop: 20,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <QrCode value={session.url} />
          </div>
          <div
            style={{
              marginTop: 16,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Badge color="var(--accent-ink)" background="var(--accent)">
              <span
                className="animate-pulse"
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: "currentColor",
                }}
              />
              Esperando el pago…
            </Badge>
          </div>

          {session.mock && (
            <Button
              variant="accent"
              full
              icon="check"
              onClick={onMockPay}
              style={{ marginTop: 20 }}
            >
              Simular pago (modo dev / mock)
            </Button>
          )}

          <Button
            variant="outline"
            full
            onClick={onCancel}
            style={{ marginTop: 10 }}
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
}

function MethodOption({
  value,
  checked,
  onChange,
  title,
  description,
  icon,
}: {
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  icon: IconName;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        padding: 14,
        borderRadius: 12,
        cursor: "pointer",
        background: checked ? "var(--primary-soft)" : "var(--surface)",
        border: `1px solid ${checked ? "var(--primary)" : "var(--border)"}`,
      }}
    >
      <input
        type="radio"
        name="payment-method"
        value={value}
        checked={checked}
        onChange={onChange}
        style={{
          position: "absolute",
          opacity: 0,
          width: 1,
          height: 1,
        }}
      />
      <span
        style={{
          width: 18,
          height: 18,
          marginTop: 1,
          borderRadius: 999,
          border: `2px solid ${checked ? "var(--primary)" : "var(--faint)"}`,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        {checked && (
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 999,
              background: "var(--primary)",
            }}
          />
        )}
      </span>
      <Icon
        name={icon}
        size={18}
        style={{ color: "var(--muted)", marginTop: 1, flexShrink: 0 }}
      />
      <span>
        <span
          style={{
            display: "block",
            fontSize: 14,
            fontWeight: 600,
            color: "var(--ink)",
          }}
        >
          {title}
        </span>
        <span
          style={{
            display: "block",
            fontSize: 13,
            color: "var(--muted)",
            marginTop: 2,
          }}
        >
          {description}
        </span>
      </span>
    </label>
  );
}

type FieldProps = {
  label: string;
  id: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

// forwardRef so react-hook-form's `register` ref attaches to the input.
const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, id, error, ...rest },
  ref,
) {
  return (
    <div>
      <label htmlFor={id} className="agro-label">
        {label}
      </label>
      <input id={id} ref={ref} className="agro-field" {...rest} />
      {error && (
        <p style={{ marginTop: 6, fontSize: 12, color: "var(--danger)" }}>
          {error}
        </p>
      )}
    </div>
  );
});
