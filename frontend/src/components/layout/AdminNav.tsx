"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Panel", icon: "chart" },
  { href: "/admin/users", label: "Usuarios", icon: "user" },
  { href: "/admin/sellers", label: "Productores", icon: "store" },
  { href: "/admin/products", label: "Productos", icon: "box" },
  { href: "/admin/orders", label: "Pedidos", icon: "clipboard" },
];

export default function AdminNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <nav className="agro-admin-nav">
      {TABS.map((tab) => {
        const active = isActive(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="agro-admin-tab"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 13px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: active ? 600 : 500,
              textDecoration: "none",
              color: active ? "var(--primary)" : "var(--muted)",
              background: active ? "var(--primary-soft)" : "transparent",
            }}
          >
            <Icon name={tab.icon} size={18} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
