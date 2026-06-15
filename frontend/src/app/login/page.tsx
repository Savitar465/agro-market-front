"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Icon, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isAuthLoading, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
      await login(username, password);
      router.push("/store");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to login");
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
          <PageTitle style={{ fontSize: 26 }}>Ingresar</PageTitle>
          <p style={{ margin: 0, fontSize: 14, color: "var(--muted)" }}>
            Usa tus credenciales para continuar.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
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
          </div>

          {error ? (
            <p style={{ margin: 0, fontSize: 14, color: "var(--danger)" }}>
              {error}
            </p>
          ) : null}

          <Button type="submit" disabled={isSubmitting} full>
            {isSubmitting ? "Ingresando…" : "Ingresar"}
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
          ¿No tienes una cuenta?{" "}
          <Link href="/register" className="agro-textlink">
            Crear cuenta
          </Link>
        </p>
      </div>
    </div>
  );
}
