"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Icon, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import { rolesLabel } from "@/lib/roles";
import { getCurrentUser, type ManagedUser } from "@/lib/services/users-http";

type QuickLink = { href: string; label: string; description: string };

const CONSUMER_LINKS: QuickLink[] = [
  {
    href: "/store",
    label: "Explorar tienda",
    description: "Descubre productos de productores locales.",
  },
  {
    href: "/cart",
    label: "Mi carrito",
    description: "Revisa los productos que vas a comprar.",
  },
  {
    href: "/orders",
    label: "Mis pedidos",
    description: "Consulta el historial y estado de tus compras.",
  },
];

const PRODUCER_LINKS: QuickLink[] = [
  {
    href: "/inventory",
    label: "Mi inventario",
    description: "Gestiona el stock de tus productos.",
  },
  {
    href: "/sell",
    label: "Publicar producto",
    description: "Agrega un nuevo producto a la venta.",
  },
  {
    href: "/orders/sales",
    label: "Pedidos recibidos",
    description: "Gestiona y actualiza el estado de tus ventas.",
  },
  {
    href: "/sellers/create",
    label: "Mi perfil de vendedor",
    description: "Configura tus datos como productor.",
  },
];

const ADMIN_LINKS: QuickLink[] = [
  {
    href: "/admin/users",
    label: "Gestión de usuarios",
    description: "Crear, editar, suspender y asociar tipos de usuario.",
  },
  {
    href: "/inventory",
    label: "Inventario",
    description: "Supervisa los productos de la plataforma.",
  },
  {
    href: "/orders/sales",
    label: "Pedidos",
    description: "Supervisa y actualiza el estado de todos los pedidos.",
  },
];

function LinkCards({ title, links }: { title: string; links: QuickLink[] }) {
  return (
    <section style={{ marginTop: 32 }}>
      <h2
        style={{
          fontFamily: "var(--display)",
          fontSize: 18,
          fontWeight: 700,
          margin: "0 0 16px",
          letterSpacing: "-.01em",
        }}
      >
        {title}
      </h2>
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        }}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="agro-card"
            style={{
              display: "block",
              padding: 18,
              border: "1px solid var(--border)",
              borderRadius: "var(--card-radius)",
              background: "var(--surface)",
              textDecoration: "none",
            }}
          >
            <p
              className="agro-textlink"
              style={{
                margin: 0,
                fontWeight: 650,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {link.label}
              <Icon name="chevR" size={14} />
            </p>
            <p
              style={{
                margin: "6px 0 0",
                fontSize: 14,
                color: "var(--muted)",
              }}
            >
              {link.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const { user: authUser, isAdmin, isSeller } = useAuth();
  // A consumer is any non-seller, non-admin (the default "user" role).
  const isConsumer = !isAdmin && !isSeller;

  const [profile, setProfile] = useState<ManagedUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await getCurrentUser();
        if (active) setProfile(me);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar el perfil",
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Fall back to the cached auth user while /users/me loads.
  const display = profile ?? authUser;

  const heading = isAdmin
    ? "Perfil de administrador"
    : isSeller
      ? "Perfil de productor"
      : "Perfil de consumidor";

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <PageTitle>{heading}</PageTitle>

      {error ? (
        <p style={{ margin: "8px 0 0", fontSize: 14, color: "var(--danger)" }}>
          {error}
        </p>
      ) : null}

      <div className="agro-panel" style={{ marginTop: 24 }}>
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 18,
            margin: 0,
          }}
        >
          <div>
            <dt style={{ fontSize: 13, color: "var(--muted)" }}>Nombre</dt>
            <dd
              style={{ margin: "4px 0 0", fontSize: 14, color: "var(--ink)" }}
            >
              {display?.name ?? "—"}
            </dd>
          </div>
          <div>
            <dt style={{ fontSize: 13, color: "var(--muted)" }}>Usuario</dt>
            <dd
              style={{ margin: "4px 0 0", fontSize: 14, color: "var(--ink)" }}
            >
              @{display?.username ?? "—"}
            </dd>
          </div>
          <div>
            <dt style={{ fontSize: 13, color: "var(--muted)" }}>Email</dt>
            <dd
              style={{ margin: "4px 0 0", fontSize: 14, color: "var(--ink)" }}
            >
              {display?.email ?? "—"}
            </dd>
          </div>
          <div>
            <dt style={{ fontSize: 13, color: "var(--muted)" }}>
              Tipo de usuario
            </dt>
            <dd
              style={{ margin: "4px 0 0", fontSize: 14, color: "var(--ink)" }}
            >
              {rolesLabel(display?.roles ?? [])}
            </dd>
          </div>
          {profile ? (
            <div>
              <dt style={{ fontSize: 13, color: "var(--muted)" }}>Estado</dt>
              <dd style={{ margin: "6px 0 0" }}>
                {profile.isActive ? (
                  <Badge icon="check">Activo</Badge>
                ) : (
                  <Badge color="var(--danger)" background="oklch(95% 0.04 25)">
                    Suspendido
                  </Badge>
                )}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      {isAdmin ? (
        <LinkCards title="Administración" links={ADMIN_LINKS} />
      ) : null}
      {isSeller ? (
        <LinkCards title="Herramientas de productor" links={PRODUCER_LINKS} />
      ) : null}
      {isConsumer ? (
        <LinkCards title="Tu actividad de compra" links={CONSUMER_LINKS} />
      ) : null}
    </div>
  );
}
