"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, PageTitle } from "@/components/ui";
import { ALL_ROLES, roleLabel } from "@/lib/roles";
import type { Role } from "@/lib/services/auth-http";
import { createUser } from "@/lib/services/users-http";

export default function CreateUserPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState<Role[]>(["user"]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleRole = (role: Role) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (roles.length === 0) {
      setError("Selecciona al menos un tipo de usuario.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createUser({ name, username, email, password, roles });
      router.push("/admin/users");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo crear el usuario",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        className="agro-panel"
        style={{ maxWidth: 460, margin: "0 auto", width: "100%" }}
      >
        <PageTitle style={{ fontSize: 26 }}>Crear usuario</PageTitle>
        <p style={{ margin: "8px 0 0", fontSize: 14, color: "var(--muted)" }}>
          Como administrador puedes crear cuentas con cualquier tipo de usuario.
        </p>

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

          <div>
            <label htmlFor="password" className="agro-label">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="agro-field"
            />
            <p
              style={{ margin: "6px 0 0", fontSize: 12, color: "var(--muted)" }}
            >
              Mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.
            </p>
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

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creando…" : "Crear usuario"}
            </Button>
            <Link href="/admin/users" className="agro-textlink">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
