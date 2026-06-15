"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  ImageTile,
  PageTitle,
  StockBadge,
} from "@/components/ui";
import { categoryMeta } from "@/lib/catalog";
import { formatCurrencyShort } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function InventoryPage() {
  const {
    inventory,
    inventoryLoading,
    inventoryError,
    refreshInventory,
    updateStock,
    deleteProduct,
    setProductStatus,
  } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    void refreshInventory();
  }, [refreshInventory]);

  const handleEditStock = (id: string, currentStock: number) => {
    setEditingId(id);
    setTempStock(currentStock);
  };

  const handleSaveStock = async (id: string) => {
    try {
      await updateStock(id, tempStock);
      setEditingId(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el stock",
      );
    }
  };

  const handleToggleStatus = async (id: string, current?: string) => {
    setBusyId(id);
    try {
      await setProductStatus(
        id,
        current === "SUSPENDED" ? "PUBLISHED" : "SUSPENDED",
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el estado",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Seguro que quieres eliminar este producto?")) {
      try {
        await deleteProduct(id);
      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "No se pudo eliminar el producto",
        );
      }
    }
  };

  if (inventoryLoading && inventory.length === 0) {
    return (
      <div
        className="agro-wrap"
        style={{ padding: "28px 0 60px", color: "var(--muted)" }}
      >
        Cargando inventario…
      </div>
    );
  }

  if (inventoryError) {
    return (
      <div
        className="agro-wrap"
        style={{ padding: "28px 0 60px", color: "var(--danger)" }}
      >
        {inventoryError}
      </div>
    );
  }

  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 22,
        }}
      >
        <div>
          <PageTitle>Gestión de inventario</PageTitle>
          <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 14 }}>
            Los productos que vendes, con su categoría, stock y estado de
            publicación.
          </p>
        </div>
        <Link href="/sell" style={{ textDecoration: "none" }}>
          <Button icon="plus">Añadir producto</Button>
        </Link>
      </div>

      {inventory.length === 0 ? (
        <div
          className="agro-panel"
          style={{
            borderStyle: "dashed",
            padding: 40,
            textAlign: "center",
            color: "var(--muted)",
            fontSize: 14,
          }}
        >
          Aún no tienes productos. Pulsa &quot;Añadir producto&quot; para crear
          el primero.
        </div>
      ) : (
        <div className="agro-panel" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table className="agro-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th style={{ textAlign: "right" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((product) => {
                  const meta = categoryMeta(product.category);
                  const editing = editingId === product.id;
                  return (
                    <tr key={product.id}>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 11,
                          }}
                        >
                          <div style={{ width: 40, flexShrink: 0 }}>
                            <ImageTile
                              src={product.image}
                              alt={product.name}
                              tone={meta.tone}
                              glyph={meta.glyph}
                              ratio="1 / 1"
                              rounded={8}
                            />
                          </div>
                          <b style={{ fontSize: 13.5 }}>{product.name}</b>
                        </div>
                      </td>
                      <td style={{ color: "var(--muted)" }}>{meta.label}</td>
                      <td>
                        <b>{formatCurrencyShort(product.price)}</b>
                        {product.unit ? (
                          <span style={{ color: "var(--faint)", fontSize: 12 }}>
                            {" "}
                            / {product.unit}
                          </span>
                        ) : null}
                      </td>
                      <td>
                        {editing ? (
                          <input
                            type="number"
                            min={0}
                            className="agro-field"
                            style={{ width: 90 }}
                            value={tempStock}
                            onChange={(e) =>
                              setTempStock(parseInt(e.target.value, 10) || 0)
                            }
                          />
                        ) : (
                          <StockBadge stock={product.stock ?? 0} />
                        )}
                      </td>
                      <td>
                        {product.status === "SUSPENDED" ? (
                          <Badge
                            color="var(--danger)"
                            background="oklch(95% 0.05 28)"
                          >
                            Suspendido
                          </Badge>
                        ) : (
                          <Badge icon="check">Publicado</Badge>
                        )}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {editing ? (
                          <div
                            style={{
                              display: "inline-flex",
                              gap: 8,
                              justifyContent: "flex-end",
                            }}
                          >
                            <Button
                              size="sm"
                              icon="check"
                              onClick={() => handleSaveStock(product.id)}
                            >
                              Guardar
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingId(null)}
                            >
                              Cancelar
                            </Button>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "inline-flex",
                              gap: 6,
                              alignItems: "center",
                              justifyContent: "flex-end",
                            }}
                          >
                            <Link
                              href={`/inventory/edit/${product.id}`}
                              title="Editar"
                            >
                              <Button
                                size="sm"
                                variant="ghost"
                                icon="sliders"
                                aria-label="Editar"
                              />
                            </Link>
                            <Button
                              size="sm"
                              variant="ghost"
                              icon="box"
                              aria-label="Editar stock"
                              title="Editar stock"
                              onClick={() =>
                                handleEditStock(product.id, product.stock ?? 0)
                              }
                            />
                            <button
                              type="button"
                              className="agro-textlink"
                              onClick={() =>
                                handleToggleStatus(product.id, product.status)
                              }
                              disabled={busyId === product.id}
                              style={{
                                fontSize: 13,
                                opacity: busyId === product.id ? 0.5 : 1,
                              }}
                            >
                              {product.status === "SUSPENDED"
                                ? "Publicar"
                                : "Suspender"}
                            </button>
                            <Button
                              size="sm"
                              variant="danger"
                              icon="trash"
                              aria-label="Eliminar"
                              title="Eliminar"
                              onClick={() => handleDelete(product.id)}
                            />
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
