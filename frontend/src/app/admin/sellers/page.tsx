"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Badge, Button, Icon } from "@/components/ui";
import type { SellerVerificationStatus } from "@/data/sellers";
import {
  type AdminSeller,
  getAllSellers,
  inviteSeller,
  type SellerInviteResult,
  setSellerVerification,
} from "@/lib/services/admin-http";

type StatusFilter = "all" | SellerVerificationStatus;

function StatusBadge({ status }: { status: SellerVerificationStatus }) {
  if (status === "VERIFIED") {
    return <Badge icon="award">Verificado</Badge>;
  }
  if (status === "REJECTED") {
    return (
      <Badge color="var(--danger)" background="oklch(95% 0.04 25)">
        Rechazado
      </Badge>
    );
  }
  return (
    <Badge color="var(--accent-ink)" background="var(--accent)" icon="clock">
      Pendiente
    </Badge>
  );
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showInvite, setShowInvite] = useState(false);

  const reloadSellers = () => {
    getAllSellers()
      .then(setSellers)
      .catch(() => {
        /* keep the current list on a refresh error */
      });
  };

  useEffect(() => {
    let active = true;
    getAllSellers()
      .then((list) => active && setSellers(list))
      .catch(
        (err) =>
          active &&
          setError(err instanceof Error ? err.message : "Error al cargar"),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sellers.filter((s) => {
      if (statusFilter !== "all" && s.verificationStatus !== statusFilter)
        return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.ownerName ?? "").toLowerCase().includes(q) ||
        (s.ownerEmail ?? "").toLowerCase().includes(q) ||
        (s.region ?? s.location ?? "").toLowerCase().includes(q)
      );
    });
  }, [sellers, query, statusFilter]);

  const handleSetStatus = async (
    target: AdminSeller,
    status: SellerVerificationStatus,
  ) => {
    setBusyId(target.id);
    try {
      await setSellerVerification(target.id, status);
      setSellers((prev) =>
        prev.map((s) =>
          s.id === target.id
            ? {
                ...s,
                verificationStatus: status,
                verifiedAt:
                  status === "VERIFIED" ? new Date().toISOString() : null,
              }
            : s,
        ),
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  };

  if (loading)
    return <p style={{ color: "var(--muted)" }}>Cargando productores…</p>;
  if (error) return <p style={{ color: "var(--danger)" }}>{error}</p>;

  const verified = sellers.filter(
    (s) => s.verificationStatus === "VERIFIED",
  ).length;
  const pending = sellers.filter(
    (s) => s.verificationStatus === "PENDING",
  ).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div
        style={{
          display: "flex",
          alignItems: "end",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 22, margin: 0 }}>
            Gestión de productores
          </h2>
          <p style={{ margin: "5px 0 0", fontSize: 14, color: "var(--muted)" }}>
            Revisá y aprobá los perfiles de productores. ({verified} verificados
            · {pending} pendientes)
          </p>
        </div>
        <Button icon="plus" onClick={() => setShowInvite(true)}>
          Invitar productor
        </Button>
      </div>

      {showInvite && (
        <InviteSellerModal
          onClose={() => setShowInvite(false)}
          onInvited={reloadSellers}
        />
      )}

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
            placeholder="Buscar por productor, dueño o región…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="agro-field"
          style={{ width: "auto", minWidth: 170 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        >
          <option value="all">Todos los estados</option>
          <option value="PENDING">Pendientes</option>
          <option value="VERIFIED">Verificados</option>
          <option value="REJECTED">Rechazados</option>
        </select>
      </div>

      <div className="agro-panel" style={{ padding: 0, overflow: "hidden" }}>
        <table className="agro-table">
          <thead>
            <tr>
              <th>Productor</th>
              <th>Dueño</th>
              <th>Productos</th>
              <th>Estado</th>
              <th style={{ textAlign: "right" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link
                    href={`/sellers/${s.id}`}
                    className="agro-textlink"
                    style={{ fontWeight: 600 }}
                  >
                    {s.name}
                  </Link>
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                    {s.region ?? s.location ?? "Sin ubicación"}
                  </div>
                </td>
                <td style={{ color: "var(--muted)" }}>
                  {s.ownerName ?? "—"}
                  {s.ownerEmail && (
                    <div style={{ fontSize: 12, color: "var(--faint)" }}>
                      {s.ownerEmail}
                    </div>
                  )}
                </td>
                <td>{s.productCount}</td>
                <td>
                  <StatusBadge status={s.verificationStatus} />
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
                    {s.verificationStatus !== "VERIFIED" && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleSetStatus(s, "VERIFIED")}
                        className="agro-textlink"
                        style={{
                          fontSize: 13,
                          color: "var(--primary)",
                          opacity: busyId === s.id ? 0.4 : 1,
                          cursor: busyId === s.id ? "not-allowed" : "pointer",
                        }}
                      >
                        Verificar
                      </button>
                    )}
                    {s.verificationStatus !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleSetStatus(s, "REJECTED")}
                        className="agro-textlink"
                        style={{
                          fontSize: 13,
                          color: "var(--danger)",
                          opacity: busyId === s.id ? 0.4 : 1,
                          cursor: busyId === s.id ? "not-allowed" : "pointer",
                        }}
                      >
                        Rechazar
                      </button>
                    )}
                    {s.verificationStatus !== "PENDING" && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleSetStatus(s, "PENDING")}
                        className="agro-textlink"
                        style={{
                          fontSize: 13,
                          color: "var(--muted)",
                          opacity: busyId === s.id ? 0.4 : 1,
                          cursor: busyId === s.id ? "not-allowed" : "pointer",
                        }}
                      >
                        Restablecer
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    textAlign: "center",
                    padding: "32px 12px",
                    color: "var(--muted)",
                    fontSize: 14,
                  }}
                >
                  No hay productores que coincidan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InviteSellerModal({
  onClose,
  onInvited,
}: {
  onClose: () => void;
  onInvited: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    location: "",
    region: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SellerInviteResult | null>(null);
  const [copied, setCopied] = useState(false);

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const invited = await inviteSeller({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        location: form.location.trim() || undefined,
        region: form.region.trim() || undefined,
      });
      setResult(invited);
      onInvited();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo invitar al productor",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyPassword = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.temporaryPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; the password is still visible to copy by hand.
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "oklch(0% 0 0 / .4)",
          border: "none",
        }}
      />
      <div
        className="agro-panel"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 480,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {result ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <h3
                style={{
                  fontFamily: "var(--display)",
                  fontSize: 20,
                  margin: 0,
                }}
              >
                Productor invitado
              </h3>
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: 14,
                  color: "var(--muted)",
                }}
              >
                Compartí estas credenciales con <b>{result.user.name}</b>. La
                contraseña temporal se muestra una sola vez.
              </p>
            </div>
            <div
              style={{
                background: "var(--surface-2)",
                borderRadius: 12,
                padding: 14,
                fontSize: 14,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <Row label="Usuario" value={result.user.username} />
              <Row label="Email" value={result.user.email} />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <span style={{ color: "var(--muted)" }}>
                  Contraseña temporal
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <code
                    style={{
                      fontFamily: "var(--mono)",
                      fontWeight: 600,
                      color: "var(--ink)",
                    }}
                  >
                    {result.temporaryPassword}
                  </code>
                  <button
                    type="button"
                    onClick={copyPassword}
                    className="agro-textlink"
                    style={{ fontSize: 12.5 }}
                  >
                    {copied ? "¡Copiado!" : "Copiar"}
                  </button>
                </span>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 12.5, color: "var(--faint)" }}>
              El productor queda <b>Pendiente</b> de verificación hasta que lo
              apruebes en esta tabla.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button onClick={onClose}>Listo</Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--display)",
                  fontSize: 20,
                  margin: 0,
                }}
              >
                Invitar productor
              </h3>
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: 14,
                  color: "var(--muted)",
                }}
              >
                Creá la cuenta de un productor. Se generará una contraseña
                temporal para compartir.
              </p>
            </div>

            <Field
              label="Nombre del productor / finca"
              value={form.name}
              onChange={update("name")}
              required
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              <Field
                label="Usuario"
                value={form.username}
                onChange={update("username")}
                required
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={update("email")}
                required
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              <Field
                label="Ubicación (opcional)"
                value={form.location}
                onChange={update("location")}
              />
              <Field
                label="Región (opcional)"
                value={form.region}
                onChange={update("region")}
              />
            </div>

            {error && (
              <p style={{ margin: 0, fontSize: 13, color: "var(--danger)" }}>
                {error}
              </p>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
              }}
            >
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" icon="check" disabled={submitting}>
                {submitting ? "Invitando…" : "Invitar"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label style={{ display: "block" }}>
      <span className="agro-label" style={{ display: "block" }}>
        {label}
      </span>
      <input
        className="agro-field"
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
      <span style={{ color: "var(--muted)" }}>{label}</span>
      <span style={{ fontWeight: 600, color: "var(--ink)" }}>{value}</span>
    </div>
  );
}
