"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import { useStore } from "@/lib/store";

function TopBanner() {
  return (
    <div
      style={{
        background: "var(--ink)",
        color: "var(--bg)",
        textAlign: "center",
        fontSize: 12.5,
        padding: "7px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        letterSpacing: ".01em",
      }}
    >
      <Icon name="truck" size={15} />
      <span>
        Envío <b>gratis</b> en pedidos superiores a <b>Bs 100</b> · Cosecha del
        día desde productores locales
      </span>
    </div>
  );
}

function Logo() {
  return (
    <Link
      href="/store"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        textDecoration: "none",
      }}
    >
      <span
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          background: "var(--primary)",
          color: "var(--primary-ink)",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <Icon name="sprout" size={20} stroke={2} />
      </span>
      <span
        style={{
          display: "flex",
          flexDirection: "column",
          lineHeight: 1,
          textAlign: "left",
        }}
      >
        <span
          style={{
            fontFamily: "var(--display)",
            fontSize: 19,
            fontWeight: 700,
            color: "var(--ink)",
            letterSpacing: "-.01em",
          }}
        >
          Agro<span style={{ color: "var(--primary)" }}>Market</span>
        </span>
        <span
          style={{
            fontSize: 9.5,
            color: "var(--faint)",
            letterSpacing: ".14em",
            textTransform: "uppercase",
            marginTop: 2,
          }}
        >
          Del campo a tu mesa
        </span>
      </span>
    </Link>
  );
}

export default function Navbar({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const router = useRouter();
  const { isAuthenticated, isAuthLoading, logout, isSeller, isAdmin } =
    useAuth();
  const canSell = isSeller || isAdmin;
  const { cart, favoriteIds } = useStore();
  const cartCount = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );
  const favoriteCount = favoriteIds.size;

  const handleLogout = async () => {
    setAccountOpen(false);
    setMenuOpen(false);
    await logout();
    router.push("/login");
  };

  const submitSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("q") as HTMLInputElement;
    router.push(`/store?q=${encodeURIComponent(input.value)}`);
  };

  // Account menu rows, gated by role.
  const accountLinks: {
    href: string;
    label: string;
    icon: Parameters<typeof Icon>[0]["name"];
  }[] = [];
  if (canSell) {
    accountLinks.push(
      { href: "/seller/analytics", label: "Panel de ventas", icon: "chart" },
      { href: "/inventory", label: "Mi inventario", icon: "box" },
      { href: "/sell", label: "Publicar producto", icon: "plus" },
      {
        href: "/sellers/create",
        label: "Mi perfil de vendedor",
        icon: "store",
      },
      { href: "/orders/sales", label: "Pedidos recibidos", icon: "clipboard" },
    );
  }
  accountLinks.push({
    href: "/favorites",
    label: "Mis favoritos",
    icon: "heart",
  });
  accountLinks.push({
    href: "/orders",
    label: "Mis pedidos",
    icon: "clipboard",
  });
  accountLinks.push({ href: "/profile", label: "Mi perfil", icon: "user" });
  if (isAdmin) {
    accountLinks.push({
      href: "/admin",
      label: "Administración",
      icon: "layers",
    });
  }

  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <TopBanner />
        <div
          className="agro-wrap"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "12px 0",
          }}
        >
          <button
            type="button"
            className="agro-only-mobile agro-iconbtn"
            onClick={() => setMenuOpen(true)}
            aria-label="Menú"
          >
            <Icon name="menu" size={22} />
          </button>
          <Logo />

          {/* search */}
          <form
            onSubmit={submitSearch}
            className="agro-search-wrap"
            style={{ flex: 1, maxWidth: 520, position: "relative" }}
          >
            <Icon
              name="search"
              size={18}
              style={{
                position: "absolute",
                left: 13,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--faint)",
              }}
            />
            <input
              name="q"
              placeholder="Buscar productos, productores…"
              style={{
                width: "100%",
                padding: "11px 14px 11px 40px",
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "var(--surface-2)",
                fontFamily: "inherit",
                fontSize: 14,
                color: "var(--ink)",
                outline: "none",
              }}
            />
          </form>

          <div style={{ flex: 1 }} className="agro-only-desktop" />

          <nav
            style={{ display: "flex", alignItems: "center", gap: 4 }}
            className="agro-only-desktop"
          >
            <Link href="/store" className="agro-navlink">
              <Icon name="store" size={17} />
              Tienda
            </Link>

            <Link href="/producers" className="agro-navlink">
              <Icon name="sprout" size={17} />
              Productores
            </Link>

            {!isAuthLoading && isAuthenticated ? (
              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  className="agro-navlink"
                  onClick={() => setAccountOpen((o) => !o)}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                  }}
                >
                  <Icon name="user" size={17} />
                  Mi cuenta
                  <Icon name="chevD" size={14} />
                </button>
                {accountOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Cerrar"
                      onClick={() => setAccountOpen(false)}
                      style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 1,
                        background: "transparent",
                        border: "none",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        right: 0,
                        top: "calc(100% + 8px)",
                        zIndex: 2,
                        background: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderRadius: 13,
                        boxShadow: "0 16px 44px oklch(0% 0 0 / .14)",
                        padding: 7,
                        minWidth: 230,
                      }}
                    >
                      {accountLinks.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          className="agro-menu-item"
                          onClick={() => setAccountOpen(false)}
                        >
                          <span
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 8,
                              background: "var(--primary-soft)",
                              color: "var(--primary)",
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Icon name={l.icon} size={16} />
                          </span>
                          {l.label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        className="agro-menu-item"
                        onClick={handleLogout}
                        style={{ color: "var(--danger)" }}
                      >
                        <span
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            background: "oklch(95% 0.05 28)",
                            color: "var(--danger)",
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="logout" size={16} />
                        </span>
                        Cerrar sesión
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="agro-navlink">
                  Ingresar
                </Link>
                <Link
                  href="/register"
                  className="agro-btn agro-btn-primary agro-btn-sm"
                  style={{ textDecoration: "none" }}
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </nav>

          {!isAuthLoading && isAuthenticated && (
            <Link
              href="/favorites"
              className="agro-iconbtn agro-only-desktop"
              style={{ position: "relative" }}
              aria-label="Favoritos"
            >
              <Icon name="heart" size={22} />
              {favoriteCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -3,
                    right: -3,
                    minWidth: 18,
                    height: 18,
                    padding: "0 4px",
                    borderRadius: 999,
                    background: "var(--danger)",
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 700,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {favoriteCount}
                </span>
              )}
            </Link>
          )}

          <Link
            href="/cart"
            className="agro-iconbtn"
            style={{ position: "relative" }}
            aria-label="Carrito"
          >
            <Icon name="cart" size={22} />
            {cartCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -3,
                  right: -3,
                  minWidth: 18,
                  height: 18,
                  padding: "0 4px",
                  borderRadius: 999,
                  background: "var(--primary)",
                  color: "var(--primary-ink)",
                  fontSize: 11,
                  fontWeight: 700,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* mobile drawer */}
      {menuOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 60 }}>
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMenuOpen(false)}
            style={{
              position: "absolute",
              inset: 0,
              background: "oklch(0% 0 0 / .4)",
              border: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 280,
              background: "var(--surface)",
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 6,
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Logo />
              <button
                type="button"
                className="agro-iconbtn"
                onClick={() => setMenuOpen(false)}
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <Link
              href="/store"
              className="agro-menu-item"
              onClick={() => setMenuOpen(false)}
            >
              <Icon name="store" size={18} />
              Tienda
            </Link>
            <Link
              href="/producers"
              className="agro-menu-item"
              onClick={() => setMenuOpen(false)}
            >
              <Icon name="sprout" size={18} />
              Productores
            </Link>
            {isAuthenticated ? (
              <>
                {accountLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="agro-menu-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Icon name={l.icon} size={18} />
                    {l.label}
                  </Link>
                ))}
                <button
                  type="button"
                  className="agro-menu-item"
                  onClick={handleLogout}
                  style={{ color: "var(--danger)" }}
                >
                  <Icon name="logout" size={18} />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="agro-menu-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="user" size={18} />
                  Ingresar
                </Link>
                <Link
                  href="/register"
                  className="agro-menu-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="plus" size={18} />
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <main style={{ flex: 1 }}>{children}</main>

      <Footer />
    </div>
  );
}

function Footer() {
  const cols: [string, [string, string][]][] = [
    [
      "Comprar",
      [
        ["Todos los productos", "/store"],
        ["Productores locales", "/producers"],
        ["Tu carrito", "/cart"],
        ["Tus pedidos", "/orders"],
      ],
    ],
    [
      "Vender",
      [
        ["Mi inventario", "/inventory"],
        ["Publicar producto", "/sell"],
        ["Perfil de vendedor", "/sellers/create"],
      ],
    ],
    [
      "AgroMarket",
      [
        ["Iniciar sesión", "/login"],
        ["Crear cuenta", "/register"],
        ["Mi perfil", "/profile"],
      ],
    ],
  ];
  return (
    <footer
      style={{
        background: "var(--surface)",
        borderTop: "1px solid var(--border)",
        marginTop: 40,
      }}
    >
      <div
        className="agro-wrap"
        style={{
          padding: "40px 0 28px",
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr 1fr 1fr",
          gap: 28,
        }}
      >
        <div>
          <Logo />
          <p
            style={{
              fontSize: 13.5,
              color: "var(--muted)",
              margin: "14px 0 0",
              maxWidth: 240,
              lineHeight: 1.6,
            }}
          >
            El mercado que conecta a productores bolivianos con tu mesa. Fresco,
            justo y local.
          </p>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <h4
              style={{
                fontSize: 13,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: ".06em",
                color: "var(--faint)",
                margin: "0 0 14px",
              }}
            >
              {title}
            </h4>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="agro-footlink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div
        className="agro-wrap"
        style={{
          padding: "16px 0",
          borderTop: "1px solid var(--border)",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
          fontSize: 12.5,
          color: "var(--faint)",
        }}
      >
        <span>© 2026 AgroMarket · Bolivia</span>
        <span>Precios en bolivianos (Bs) · Cosecha del día</span>
      </div>
    </footer>
  );
}
