"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge, Button, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import { ALL_ROLES, roleLabel } from "@/lib/roles";
import type { Role } from "@/lib/services/auth-http";
import {
  getUser,
  type ManagedUser,
  reactivateUser,
  suspendUser,
  updateUser,
} from "@/lib/services/users-http";

export default function EditUserPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { user: currentUser } = useAuth();
  const isSelf = currentUser?.id === id;

  const [user, setUser] = useState<ManagedUser | null>(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const applyUser = useCallback((u: ManagedUser) => {
    setUser(u);
    setName(u.name);
    setUsername(u.username);
    setEmail(u.email);
    setRoles(u.roles);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const u = await getUser(id);
        if (active) applyUser(u);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Usuario no encontrado",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, applyUser]);

  const toggleRole = (role: Role) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (roles.length === 0) {
      setError("Selecciona al menos un tipo de usuario.");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updateUser(id, { name, username, email, roles });
      applyUser(updated);
      setNotice("Cambios guardados.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async () => {
    if (!user) return;
    setIsToggling(true);
    setError(null);
    setNotice(null);
    try {
      const updated = user.isActive
        ? await suspendUser(id)
        : await reactivateUser(id);
      applyUser(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setIsToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <p style={{ color: "var(--muted)" }}>Cargando…</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
        <p style={{ color: "var(--danger)" }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        className="agro-panel"
        style={{ maxWidth: 460, margin: "0 auto", width: "100%" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <PageTitle style={{ fontSize: 26 }}>Editar usuario</PageTitle>
          {user ? (
            user.isActive ? (
              <Badge icon="check">Activo</Badge>
            ) : (
              <Badge color="var(--danger)" background="oklch(95% 0.04 25)">
                Suspendido
              </Badge>
            )
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            marginTop: 24,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div>
            <label htmlFor="name" className="agro-label">
              Nombre completo
            </label>
            <input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="agro-field"
            />
          </div>

          <div>
            <label htmlFor="username" className="agro-label">
              Usuario
            </label>
            <input
              id="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="agro-field"
            />
          </div>

          <div>
            <label htmlFor="email" className="agro-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="agro-field"
            />
          </div>

          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="agro-label" style={{ padding: 0 }}>
              Tipo de usuario
            </legend>
            <div
              style={{
                marginTop: 8,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {ALL_ROLES.map((role) => (
                <label
                  key={role}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 14,
                    color: "var(--ink)",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={roles.includes(role)}
                    onChange={() => toggleRole(role)}
                    style={{
                      width: 16,
                      height: 16,
                      accentColor: "var(--primary)",
                    }}
                  />
                  {roleLabel(role)}
                </label>
              ))}
            </div>
          </fieldset>

          {error ? (
            <p style={{ margin: 0, fontSize: 14, color: "var(--danger)" }}>
              {error}
            </p>
          ) : null}
          {notice ? (
            <p style={{ margin: 0, fontSize: 14, color: "var(--primary)" }}>
              {notice}
            </p>
          ) : null}

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar cambios"}
            </Button>
            <Link href="/admin/users" className="agro-textlink">
              Volver
            </Link>
          </div>
        </form>

        <div
          style={{
            marginTop: 24,
            borderTop: "1px solid var(--border)",
            paddingTop: 18,
          }}
        >
          <Button
            type="button"
            variant="outline"
            full
            disabled={isToggling || isSelf}
            onClick={handleToggleActive}
            title={isSelf ? "No puedes cambiar tu propio estado" : undefined}
          >
            {user?.isActive ? "Suspender usuario" : "Reactivar usuario"}
          </Button>
        </div>
      </div>
    </div>
  );
}
