"use client";

import Link from "next/link";
import { Badge, Icon, ImageTile, Stars } from "@/components/ui";
import { toneFromString } from "@/lib/catalog";
import { formatDistance } from "@/lib/geo";
import type { ProducerSummary } from "@/lib/producers";

export type { ProducerSummary };

export default function ProducerCard({
  producer,
}: {
  producer: ProducerSummary;
}) {
  const tone = toneFromString(producer.name);

  return (
    <Link
      href={`/sellers/${producer.id}`}
      className="agro-card"
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--card-radius)",
        overflow: "hidden",
        height: "100%",
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <div style={{ position: "relative" }}>
        <ImageTile
          src={producer.cover}
          alt={producer.name}
          tone={tone}
          glyph="store"
          ratio="16 / 9"
        />
        {typeof producer.rating === "number" && (
          <span
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              background: "oklch(100% 0 0 / .9)",
              borderRadius: 999,
              padding: "4px 9px",
              backdropFilter: "blur(3px)",
            }}
          >
            <Stars value={producer.rating} size={12} />
          </span>
        )}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "14px 15px 15px",
          gap: 6,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "var(--primary)",
              color: "var(--primary-ink)",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icon name="sprout" size={19} stroke={1.8} />
          </span>
          <h3
            className="agro-clamp-1"
            style={{
              fontSize: 16,
              fontWeight: 650,
              margin: 0,
              flex: 1,
              minWidth: 0,
            }}
          >
            {producer.name}
          </h3>
          {producer.verified && (
            <span
              title="Productor verificado"
              style={{
                display: "grid",
                placeItems: "center",
                width: 20,
                height: 20,
                borderRadius: 999,
                flexShrink: 0,
                background: "var(--primary)",
                color: "var(--primary-ink)",
              }}
            >
              <Icon name="check" size={12} stroke={3} />
            </span>
          )}
        </div>

        {(producer.place || producer.since) && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              color: "var(--muted)",
              fontSize: 12.5,
            }}
          >
            <Icon name="pin" size={13} />
            <span className="agro-clamp-1">
              {producer.place ?? "Ubicación no especificada"}
              {producer.since ? ` · desde ${producer.since}` : ""}
            </span>
          </span>
        )}

        {producer.story && (
          <p
            className="agro-clamp-2"
            style={{
              margin: "2px 0 0",
              fontSize: 13,
              lineHeight: 1.5,
              color: "var(--muted)",
            }}
          >
            {producer.story}
          </p>
        )}

        {producer.tags && producer.tags.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {producer.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} icon="tag">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            fontSize: 12.5,
            color: "var(--faint)",
          }}
        >
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
          >
            <Icon name="box" size={13} />
            {producer.productCount}{" "}
            {producer.productCount === 1 ? "producto" : "productos"}
          </span>
          {producer.distanceKm != null && (
            <span
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <Icon name="pin" size={12} />a{" "}
              {formatDistance(producer.distanceKm)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
