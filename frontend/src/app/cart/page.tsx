"use client";

import Link from "next/link";
import {
  Button,
  Icon,
  ImageTile,
  PageTitle,
  QtyStepper,
} from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import { formatCurrency } from "@/lib/format";
import { useStore } from "@/lib/store";

const FREE_SHIPPING_THRESHOLD = 100;

export default function Page() {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const {
    cart,
    cartTotal,
    cartLoading,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  if (isAuthLoading || cartLoading) {
    return (
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <div
          style={{
            minHeight: 400,
            display: "grid",
            placeItems: "center",
          }}
        >
          <div
            className="animate-spin"
            style={{
              width: 44,
              height: 44,
              borderRadius: 999,
              border: "3px solid var(--border)",
              borderTopColor: "var(--primary)",
            }}
          />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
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
          <PageTitle style={{ margin: "20px 0 8px" }}>Tu carrito</PageTitle>
          <p
            style={{
              color: "var(--muted)",
              fontSize: 15,
              margin: "0 0 22px",
            }}
          >
            Inicia sesión para ver tu carrito.
          </p>
          <Link href="/login">
            <Button size="lg" icon="user">
              Iniciar sesión
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleClear = () => {
    if (window.confirm("¿Quitar todos los productos de tu carrito?")) {
      void clearCart();
    }
  };

  const pct = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal);

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 24,
          flexWrap: "wrap",
        }}
      >
        <PageTitle>Tu carrito</PageTitle>
        {cart.length > 0 && (
          <Button variant="ghost" size="sm" icon="trash" onClick={handleClear}>
            Vaciar carrito
          </Button>
        )}
      </div>

      {cart.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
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
          <p
            style={{
              color: "var(--muted)",
              fontSize: 15,
              margin: "18px 0 22px",
            }}
          >
            Tu carrito está vacío.
          </p>
          <Link href="/store">
            <Button size="lg" iconRight="arrowR">
              Seguir comprando
            </Button>
          </Link>
        </div>
      ) : (
        <div
          className="agro-2col"
          style={{
            display: "grid",
            gridTemplateColumns: "1.6fr 1fr",
            gap: 28,
            alignItems: "start",
          }}
        >
          {/* Line items */}
          <div
            className="agro-panel"
            style={{ display: "flex", flexDirection: "column", gap: 4 }}
          >
            {cart.map((item, idx) => {
              const unitPrice = Number(item.product?.price ?? 0);
              const lineTotal = unitPrice * item.quantity;
              const stock = item.product?.stock;
              const atMaxStock = stock !== undefined && item.quantity >= stock;

              return (
                <div
                  key={item.itemId}
                  style={{
                    display: "flex",
                    gap: 14,
                    padding: "16px 0",
                    alignItems: "flex-start",
                    borderTop: idx === 0 ? "none" : "1px solid var(--border)",
                  }}
                >
                  <Link
                    href={`/products/${item.productId}`}
                    style={{
                      width: 84,
                      flexShrink: 0,
                      borderRadius: 12,
                      overflow: "hidden",
                      display: "block",
                    }}
                  >
                    <ImageTile
                      src={item.product?.image}
                      alt={item.product?.name ?? "Producto"}
                      glyph="leaf"
                      ratio="1 / 1"
                      rounded={12}
                    />
                  </Link>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <Link
                        href={`/products/${item.productId}`}
                        className="agro-clamp-2"
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: "var(--ink)",
                          textDecoration: "none",
                        }}
                      >
                        {item.product?.name}
                      </Link>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: 15,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: "4px 0 12px",
                        fontSize: 13,
                        color: "var(--muted)",
                      }}
                    >
                      {formatCurrency(unitPrice)}
                      {item.product?.unit ? ` / ${item.product.unit}` : ""}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <QtyStepper
                          value={item.quantity}
                          onChange={(v) => updateCartQty(item.itemId, v)}
                          min={1}
                          max={stock ?? 99}
                          size="sm"
                        />
                        {atMaxStock && (
                          <span
                            style={{
                              fontSize: 12,
                              color: "var(--accent-ink)",
                            }}
                          >
                            Máx. disponible
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.itemId)}
                        className="agro-textlink"
                        style={{ fontSize: 13 }}
                      >
                        <Icon name="trash" size={14} />
                        Quitar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order summary */}
          <aside style={{ position: "sticky", top: 90 }}>
            <div className="agro-panel">
              <h2
                style={{
                  fontSize: 16,
                  fontWeight: 650,
                  margin: "0 0 16px",
                }}
              >
                Resumen del pedido
              </h2>

              {/* Free-shipping progress */}
              <div style={{ marginBottom: 18 }}>
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--muted)",
                    margin: "0 0 8px",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Icon
                    name="truck"
                    size={15}
                    style={{ color: "var(--primary)" }}
                  />
                  {cartTotal >= FREE_SHIPPING_THRESHOLD ? (
                    <span>
                      <b style={{ color: "var(--primary)" }}>
                        ¡Tienes envío gratis!
                      </b>
                    </span>
                  ) : (
                    <span>
                      Te faltan{" "}
                      <b style={{ color: "var(--ink)" }}>
                        {formatCurrency(remaining)}
                      </b>{" "}
                      para el envío gratis
                    </span>
                  )}
                </p>
                <div
                  style={{
                    height: 6,
                    borderRadius: 999,
                    background: "var(--surface-2)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      background: "var(--primary)",
                      transition: "width .3s",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--border)",
                  paddingTop: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  fontSize: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>Subtotal</span>
                  <span style={{ fontWeight: 600 }}>
                    {formatCurrency(cartTotal)}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>Envío</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color:
                        cartTotal >= FREE_SHIPPING_THRESHOLD
                          ? "var(--primary)"
                          : "var(--ink)",
                    }}
                  >
                    Gratis
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginTop: 4,
                    paddingTop: 12,
                    borderTop: "1px solid var(--border)",
                  }}
                >
                  <b style={{ fontSize: 16 }}>Total</b>
                  <b
                    style={{
                      fontFamily: "var(--display)",
                      fontSize: 24,
                    }}
                  >
                    {formatCurrency(cartTotal)}
                  </b>
                </div>
              </div>

              <Link
                href="/checkout"
                style={{ display: "block", marginTop: 18 }}
              >
                <Button size="lg" full iconRight="arrowR">
                  Finalizar compra
                </Button>
              </Link>

              <Link
                href="/store"
                className="agro-textlink"
                style={{
                  justifyContent: "center",
                  marginTop: 14,
                  fontSize: 13,
                }}
              >
                <Icon name="arrowL" size={14} />
                Seguir comprando
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
