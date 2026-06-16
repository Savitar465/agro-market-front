import type React from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import AdminNav from "@/components/layout/AdminNav";
import { Icon } from "@/components/ui";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireAuth roles={["admin"]}>
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 18,
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "var(--ink)",
              color: "var(--bg)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Icon name="layers" size={20} />
          </span>
          <div>
            <div
              style={{
                fontFamily: "var(--display)",
                fontSize: 20,
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              Panel de administración
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              Gestión y supervisión del marketplace
            </div>
          </div>
        </div>

        <div className="agro-admin-shell">
          <aside className="agro-admin-aside">
            <AdminNav />
          </aside>
          <section style={{ minWidth: 0 }}>{children}</section>
        </div>
      </div>
    </RequireAuth>
  );
}
