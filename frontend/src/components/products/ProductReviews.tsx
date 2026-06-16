"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Icon } from "@/components/ui";
import { useAuth } from "@/lib/auth/auth-context";
import {
  deleteReview as deleteReviewRequest,
  getMyReview,
  getProductReviews,
  type MyReview,
  type ProductReviews as ProductReviewsData,
  submitReview as submitReviewRequest,
} from "@/lib/services/reviews-http";
import { useStore } from "@/lib/store";
import { useToast } from "@/lib/toast";

/** Read-only row of 5 stars filled up to `value`. */
function StarRating({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon
          key={n}
          name="star"
          size={size}
          stroke={n <= value ? 0 : 1.5}
          style={{
            color: n <= value ? "var(--star)" : "var(--faint)",
            fill: n <= value ? "var(--star)" : "transparent",
          }}
        />
      ))}
    </span>
  );
}

/** Clickable 1-5 star input. */
function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          onClick={() => onChange(n)}
          aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 2,
            lineHeight: 0,
          }}
        >
          <Icon
            name="star"
            size={28}
            stroke={n <= value ? 0 : 1.6}
            style={{
              color: n <= value ? "var(--star)" : "var(--faint)",
              fill: n <= value ? "var(--star)" : "transparent",
            }}
          />
        </button>
      ))}
    </div>
  );
}

function formatDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ProductReviews({ productId }: { productId: string }) {
  const { isAuthenticated } = useAuth();
  const { refreshProducts } = useStore();
  const toast = useToast();

  const [data, setData] = useState<ProductReviewsData | null>(null);
  const [mine, setMine] = useState<MyReview | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadMine = useCallback(async () => {
    if (!isAuthenticated) {
      setMine(null);
      return;
    }
    try {
      const result = await getMyReview(productId);
      setMine(result);
      if (result.myReview) {
        setRating(result.myReview.rating);
        setComment(result.myReview.comment ?? "");
      }
    } catch {
      setMine(null);
    }
  }, [isAuthenticated, productId]);

  useEffect(() => {
    let active = true;
    getProductReviews(productId)
      .then((result) => active && setData(result))
      .catch(
        () =>
          active &&
          setData({
            summary: { count: 0, average: null, distribution: {} },
            reviews: [],
          }),
      );
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  const handleSubmit = async () => {
    if (rating < 1) {
      toast.error("Elegí una puntuación de 1 a 5 estrellas.");
      return;
    }
    setSubmitting(true);
    try {
      const updated = await submitReviewRequest(productId, {
        rating,
        comment: comment.trim() || undefined,
      });
      setData(updated);
      await loadMine();
      void refreshProducts();
      toast.success("¡Gracias por tu reseña!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo guardar tu reseña.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const updated = await deleteReviewRequest(productId);
      setData(updated);
      setRating(0);
      setComment("");
      await loadMine();
      void refreshProducts();
      toast.info("Tu reseña fue eliminada.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo eliminar tu reseña.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!data) return null;

  const { summary, reviews } = data;
  const canReview = mine?.canReview ?? false;
  const hasMine = Boolean(mine?.myReview);

  return (
    <section style={{ marginTop: 40 }}>
      <h2
        style={{
          fontFamily: "var(--display)",
          fontSize: 24,
          fontWeight: 700,
          margin: "0 0 18px",
        }}
      >
        Reseñas
        {summary.count > 0 && (
          <span
            style={{
              fontSize: 15,
              fontWeight: 500,
              color: "var(--muted)",
              marginLeft: 8,
            }}
          >
            ({summary.count})
          </span>
        )}
      </h2>

      <div
        className="agro-2col"
        style={{
          display: "grid",
          gridTemplateColumns: "260px 1fr",
          gap: 28,
          alignItems: "start",
        }}
      >
        {/* Summary */}
        <div className="agro-panel" style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "var(--display)",
              fontSize: 44,
              fontWeight: 750,
              lineHeight: 1,
            }}
          >
            {summary.average !== null ? summary.average.toFixed(1) : "—"}
          </div>
          <div style={{ marginTop: 8 }}>
            <StarRating value={Math.round(summary.average ?? 0)} size={18} />
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
            {summary.count} {summary.count === 1 ? "reseña" : "reseñas"}
          </div>

          {summary.count > 0 && (
            <div style={{ marginTop: 16, textAlign: "left" }}>
              {[5, 4, 3, 2, 1].map((star) => {
                const n = summary.distribution[String(star)] ?? 0;
                const pct = summary.count > 0 ? (n / summary.count) * 100 : 0;
                return (
                  <div
                    key={star}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{ fontSize: 12, color: "var(--muted)", width: 12 }}
                    >
                      {star}
                    </span>
                    <Icon
                      name="star"
                      size={12}
                      stroke={0}
                      style={{ color: "var(--star)", fill: "var(--star)" }}
                    />
                    <div
                      style={{
                        flex: 1,
                        height: 6,
                        borderRadius: 999,
                        background: "var(--surface-2)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: "var(--star)",
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        color: "var(--faint)",
                        width: 18,
                        textAlign: "right",
                      }}
                    >
                      {n}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Form + list */}
        <div>
          {isAuthenticated && canReview ? (
            <div
              className="agro-panel"
              style={{
                marginBottom: 20,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ fontWeight: 650, fontSize: 15 }}>
                {hasMine ? "Editá tu reseña" : "Dejá tu reseña"}
              </div>
              <StarPicker value={rating} onChange={setRating} />
              <textarea
                className="agro-field"
                placeholder="Contanos qué te pareció el producto… (opcional)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                style={{ minHeight: 80, resize: "vertical" }}
              />
              <div style={{ display: "flex", gap: 10 }}>
                <Button
                  icon="check"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {hasMine ? "Actualizar reseña" : "Publicar reseña"}
                </Button>
                {hasMine && (
                  <Button
                    variant="outline"
                    icon="trash"
                    onClick={handleDelete}
                    disabled={submitting}
                  >
                    Eliminar
                  </Button>
                )}
              </div>
            </div>
          ) : isAuthenticated ? (
            <div
              className="agro-panel"
              style={{ marginBottom: 20, color: "var(--muted)", fontSize: 14 }}
            >
              Comprá este producto para poder dejar una reseña.
            </div>
          ) : null}

          {reviews.length === 0 ? (
            <div
              style={{
                padding: "32px 18px",
                textAlign: "center",
                color: "var(--muted)",
                fontSize: 14,
                border: "1px dashed var(--border)",
                borderRadius: 14,
              }}
            >
              Todavía no hay reseñas. ¡Sé el primero en opinar!
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="agro-panel"
                  style={{ padding: 16 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 999,
                          background: "var(--primary-soft)",
                          color: "var(--primary)",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 700,
                          fontSize: 14,
                          flexShrink: 0,
                        }}
                      >
                        {review.authorName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {review.authorName}
                          {review.mine && (
                            <span
                              style={{
                                fontSize: 12,
                                color: "var(--primary)",
                                marginLeft: 6,
                              }}
                            >
                              (vos)
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--faint)" }}>
                          {formatDate(review.createDateTime)}
                        </div>
                      </div>
                    </div>
                    <StarRating value={review.rating} size={14} />
                  </div>
                  {review.comment && (
                    <p
                      style={{
                        margin: "12px 0 0",
                        fontSize: 14,
                        lineHeight: 1.6,
                        color: "var(--muted)",
                      }}
                    >
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
