"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Icon } from "@/components/ui";
import type { Product, ProductStatus } from "@/data/products";
import { formatCurrency } from "@/lib/format";
import { getAllProducts } from "@/lib/services/admin-http";
import { deleteProduct, setProductStatus } from "@/lib/services/products-http";

type StatusFilter = "all" | ProductStatus;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    let active = true;
    getAllProducts()
      .then((list) => active && setProducts(list))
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
    return products.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.seller?.name ?? "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, query, statusFilter]);

  const handleToggleStatus = async (target: Product) => {
    const next: ProductStatus =
      target.status === "PUBLISHED" ? "SUSPENDED" : "PUBLISHED";
    setBusyId(target.id);
    try {
      const updated = await setProductStatus(target.id, next);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === target.id ? { ...p, status: updated.status } : p,
        ),
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (target: Product) => {
    if (
      !confirm(`¿Eliminar "${target.name}"? Esta acción no se puede deshacer.`)
    )
      return;
    setBusyId(target.id);
    try {
      await deleteProduct(target.id);
      setProducts((prev) => prev.filter((p) => p.id !== target.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo eliminar");
    } finally {
      setBusyId(null);
    }
  };

  if (loading)
    return <p style={{ color: "var(--muted)" }}>Cargando productos…</p>;
  if (error) return <p style={{ color: "var(--danger)" }}>{error}</p>;

  const published = products.filter((p) => p.status === "PUBLISHED").length;
  const suspended = products.filter((p) => p.status === "SUSPENDED").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <h2 style={{ fontFamily: "var(--display)", fontSize: 22, margin: 0 }}>
          Gestión de productos
        </h2>
        <p style={{ margin: "5px 0 0", fontSize: 14, color: "var(--muted)" }}>
          Supervisa el catálogo de todos los productores: publica, suspende o
          elimina productos. ({published} publicados · {suspended} suspendidos)
        </p>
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
            placeholder="Buscar por nombre, productor o categoría…"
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
          <option value="PUBLISHED">Publicados</option>
          <option value="SUSPENDED">Suspendidos</option>
        </select>
      </div>

      <div className="agro-panel" style={{ padding: 0, overflow: "hidden" }}>
        <table className="agro-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Productor</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th style={{ textAlign: "right" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                    {p.category}
                  </div>
                </td>
                <td style={{ color: "var(--muted)" }}>
                  {p.seller?.name ?? "—"}
                </td>
                <td>{formatCurrency(p.price)}</td>
                <td
                  style={{
                    color: (p.stock ?? 0) <= 0 ? "var(--danger)" : "var(--ink)",
                    fontWeight: (p.stock ?? 0) <= 0 ? 600 : 400,
                  }}
                >
                  {p.stock ?? 0}
                </td>
                <td>
                  {p.status === "PUBLISHED" ? (
                    <Badge icon="check">Publicado</Badge>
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
                      href={`/inventory/edit/${p.id}`}
                      className="agro-textlink"
                      style={{ fontSize: 13 }}
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === p.id}
                      onClick={() => handleToggleStatus(p)}
                      className="agro-textlink"
                      style={{
                        fontSize: 13,
                        color: "var(--accent-ink)",
                        opacity: busyId === p.id ? 0.4 : 1,
                        cursor: busyId === p.id ? "not-allowed" : "pointer",
                      }}
                    >
                      {p.status === "PUBLISHED" ? "Suspender" : "Publicar"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === p.id}
                      onClick={() => handleDelete(p)}
                      className="agro-textlink"
                      style={{
                        fontSize: 13,
                        color: "var(--danger)",
                        opacity: busyId === p.id ? 0.4 : 1,
                        cursor: busyId === p.id ? "not-allowed" : "pointer",
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: "32px 12px",
                    color: "var(--muted)",
                    fontSize: 14,
                  }}
                >
                  No hay productos que coincidan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
