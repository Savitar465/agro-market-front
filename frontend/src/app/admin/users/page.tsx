"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { IconName } from "@/components/ui";
import { Badge, Button, Icon } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import { rolesLabel } from "@/lib/roles";
import type { Role } from "@/lib/services/auth-http";
import {
  deleteUser,
  listUsers,
  type ManagedUser,
  reactivateUser,
  suspendUser,
} from "@/lib/services/users-http";

type RoleFilter = "all" | Role;
type StatusFilter = "all" | "active" | "suspended";

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: IconName;
  label: string;
  value: number | string;
  tone: number;
}) {
  return (
    <div className="agro-panel" style={{ padding: 18 }}>
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: `oklch(94% 0.05 ${tone})`,
          color: `oklch(45% 0.12 ${tone})`,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon name={icon} size={20} />
      </span>
      <div
        style={{
          fontFamily: "var(--display)",
          fontSize: 26,
          fontWeight: 700,
          marginTop: 14,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 5 }}>
        {label}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await listUsers());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggleActive = async (target: ManagedUser) => {
    setBusyId(target.id);
    try {
      const updated = target.isActive
        ? await suspendUser(target.id)
        : await reactivateUser(target.id);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unable to update user");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (target: ManagedUser) => {
    if (!confirm(`Delete user "${target.username}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(target.id);
    try {
      await deleteUser(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unable to delete user");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && !u.roles.includes(roleFilter)) return false;
      if (statusFilter === "active" && !u.isActive) return false;
      if (statusFilter === "suspended" && u.isActive) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter, statusFilter]);

  if (loading) {
    return <p style={{ color: "var(--muted)" }}>Cargando usuarios…</p>;
  }
  if (error) {
    return <p style={{ color: "var(--danger)" }}>{error}</p>;
  }

  const activeCount = users.filter((u) => u.isActive).length;
  const sellerCount = users.filter((u) => u.roles.includes("seller")).length;
  const adminCount = users.filter((u) => u.roles.includes("admin")).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 22, margin: 0 }}>
            Gestión de usuarios
          </h2>
          <p style={{ margin: "5px 0 0", fontSize: 14, color: "var(--muted)" }}>
            Crear, editar, asociar tipo de usuario y suspender o reactivar
            cuentas.
          </p>
        </div>
        <Link href="/admin/users/create">
          <Button icon="plus">Crear usuario</Button>
        </Link>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 14,
        }}
        className="agro-stat-grid"
      >
        <StatCard
          icon="user"
          label="Usuarios"
          value={users.length}
          tone={250}
        />
        <StatCard icon="check" label="Activos" value={activeCount} tone={150} />
        <StatCard
          icon="store"
          label="Productores"
          value={sellerCount}
          tone={75}
        />
        <StatCard
          icon="award"
          label="Administradores"
          value={adminCount}
          tone={40}
        />
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
          <Icon
            name="search"
            size={17}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--faint)",
            }}
          />
          <input
            className="agro-field"
            style={{ paddingLeft: 38 }}
            placeholder="Buscar por nombre, usuario o correo…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="agro-field"
          style={{ width: "auto", minWidth: 150 }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
        >
          <option value="all">Todos los tipos</option>
          <option value="user">Consumidores</option>
          <option value="seller">Productores</option>
          <option value="admin">Administradores</option>
        </select>
        <select
          className="agro-field"
          style={{ width: "auto", minWidth: 150 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        >
          <option value="all">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="suspended">Suspendidos</option>
        </select>
      </div>

      <div className="agro-panel" style={{ padding: 0, overflow: "hidden" }}>
        <table className="agro-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th style={{ textAlign: "right" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const isSelf = currentUser?.id === u.id;
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--ink)" }}>
                      {u.name}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--muted)" }}>
                      @{u.username} · {u.email}
                    </div>
                  </td>
                  <td style={{ color: "var(--muted)" }}>
                    {rolesLabel(u.roles)}
                  </td>
                  <td>
                    {u.isActive ? (
                      <Badge icon="check">Activo</Badge>
                    ) : (
                      <Badge
                        color="var(--danger)"
                        background="oklch(95% 0.04 25)"
                      >
                        Suspendido
                      </Badge>
                    )}
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 14,
                      }}
                    >
                      <Link
                        href={`/admin/users/${u.id}`}
                        className="agro-textlink"
                        style={{ fontSize: 13 }}
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === u.id || isSelf}
                        onClick={() => handleToggleActive(u)}
                        className="agro-textlink"
                        style={{
                          fontSize: 13,
                          color: "var(--accent-ink)",
                          opacity: busyId === u.id || isSelf ? 0.4 : 1,
                          cursor:
                            busyId === u.id || isSelf
                              ? "not-allowed"
                              : "pointer",
                        }}
                        title={
                          isSelf
                            ? "No puedes cambiar tu propio estado"
                            : undefined
                        }
                      >
                        {u.isActive ? "Suspender" : "Reactivar"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id || isSelf}
                        onClick={() => handleDelete(u)}
                        className="agro-textlink"
                        style={{
                          fontSize: 13,
                          color: "var(--danger)",
                          opacity: busyId === u.id || isSelf ? 0.4 : 1,
                          cursor:
                            busyId === u.id || isSelf
                              ? "not-allowed"
                              : "pointer",
                        }}
                        title={
                          isSelf
                            ? "No puedes eliminar tu propia cuenta"
                            : undefined
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    textAlign: "center",
                    padding: "32px 12px",
                    color: "var(--muted)",
                    fontSize: 14,
                  }}
                >
                  No hay usuarios que coincidan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
