"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Icon, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";

type RegisterRole = "user" | "seller";

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, isAuthLoading, register } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegisterRole>("user");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && isAuthenticated) {
      router.replace("/store");
    }
  }, [isAuthLoading, isAuthenticated, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await register({ name, username, email, password, role });
      router.push("/store");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        className="agro-panel"
        style={{ maxWidth: 420, margin: "0 auto", width: "100%" }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            marginBottom: 18,
          }}
        >
          <span
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "var(--primary)",
              color: "var(--primary-ink)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Icon name="sprout" size={26} />
          </span>
          <PageTitle style={{ fontSize: 26 }}>Crear cuenta</PageTitle>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              color: "var(--muted)",
              textAlign: "center",
            }}
          >
            Únete a AgroMarket como comprador o productor.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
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
              style={{
                margin: "6px 0 0",
                fontSize: 12,
                color: "var(--muted)",
              }}
            >
              Mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.
            </p>
          </div>

          <div>
            <label htmlFor="role" className="agro-label">
              Tipo de cuenta
            </label>
            <div className="agro-select-wrap" style={{ width: "100%" }}>
              <Icon name="user" size={15} />
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as RegisterRole)}
                className="agro-select"
                style={{ flex: 1 }}
              >
                <option value="user">Consumidor (comprador)</option>
                <option value="seller">Productor (vendedor)</option>
              </select>
              <Icon name="chevD" size={14} />
            </div>
          </div>

          {error ? (
            <p style={{ margin: 0, fontSize: 14, color: "var(--danger)" }}>
              {error}
            </p>
          ) : null}

          <Button type="submit" disabled={isSubmitting} full>
            {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
          </Button>
        </form>

        <p
          style={{
            marginTop: 18,
            textAlign: "center",
            fontSize: 14,
            color: "var(--muted)",
          }}
        >
          ¿Ya tienes una cuenta?{" "}
          <Link href="/login" className="agro-textlink">
            Ingresar
          </Link>
        </p>
      </div>
    </div>
  );
}
