"use client";

import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

export type { IconName } from "./Icon";
export { default as Icon } from "./Icon";

/* ---------------- Button ---------------- */
type Variant = "primary" | "accent" | "outline" | "ghost" | "soft" | "danger";
type Size = "sm" | "md" | "lg";

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  children,
  full,
  className,
  style,
  ...rest
}: {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  full?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const fontSize = size === "sm" ? 13 : size === "lg" ? 15.5 : 14;
  return (
    <button
      type="button"
      className={`agro-btn agro-btn-${variant} agro-btn-${size} ${className ?? ""}`}
      style={{ width: full ? "100%" : "auto", ...style }}
      {...rest}
    >
      {icon && <Icon name={icon} size={fontSize + 3} />}
      {children}
      {iconRight && <Icon name={iconRight} size={fontSize + 2} />}
    </button>
  );
}

/* ---------------- Rating stars ---------------- */
export function Stars({
  value,
  size = 13,
  showNum = true,
}: {
  value: number;
  size?: number;
  showNum?: boolean;
}) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Icon
        name="star"
        size={size}
        stroke={0}
        style={{ color: "var(--star)", fill: "var(--star)" }}
      />
      {showNum && (
        <span
          style={{ fontSize: size + 1, fontWeight: 600, color: "var(--ink)" }}
        >
          {value.toFixed(1)}
        </span>
      )}
    </span>
  );
}

/* ---------------- Stock badge ---------------- */
export function StockBadge({ stock }: { stock: number }) {
  const low = stock <= 35;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 11.5,
        fontWeight: 600,
        padding: "3px 8px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        color: low ? "var(--danger)" : "var(--primary)",
        background: low ? "oklch(95% 0.05 28)" : "var(--primary-soft)",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: 999,
          background: "currentColor",
        }}
      />
      {stock <= 0 ? "Agotado" : low ? `Quedan ${stock}` : `${stock} disp.`}
    </span>
  );
}

/* ---------------- Generic pill badge ---------------- */
export function Badge({
  children,
  color = "var(--primary)",
  background = "var(--primary-soft)",
  icon,
}: {
  children: ReactNode;
  color?: string;
  background?: string;
  icon?: IconName;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 12,
        fontWeight: 600,
        padding: "4px 10px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        color,
        background,
      }}
    >
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  );
}

/* ---------------- Qty stepper ---------------- */
export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? 28 : 34;
  const btn: CSSProperties = {
    width: dim,
    height: dim,
    display: "grid",
    placeItems: "center",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "var(--ink)",
    borderRadius: 8,
  };
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid var(--border)",
        borderRadius: 10,
        background: "var(--surface)",
      }}
    >
      <button
        type="button"
        style={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Restar"
      >
        <Icon name="minus" size={16} />
      </button>
      <span
        style={{
          minWidth: 26,
          textAlign: "center",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        {value}
      </span>
      <button
        type="button"
        style={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Sumar"
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

/* ---------------- Image tile (duotone placeholder when no photo) ---------------- */
export function ImageTile({
  src,
  alt,
  tone = 130,
  glyph = "leaf",
  label,
  ratio,
  rounded = 0,
  badge,
  children,
}: {
  src?: string | null;
  alt?: string;
  tone?: number;
  glyph?: IconName;
  label?: string;
  ratio?: string;
  rounded?: number;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  const bg: CSSProperties = {
    backgroundColor: `oklch(93% 0.06 ${tone})`,
    backgroundImage: `radial-gradient(120% 90% at 78% 18%, oklch(96% 0.05 ${tone}) 0%, oklch(88% 0.08 ${tone}) 60%, oklch(82% 0.09 ${tone}) 100%)`,
  };
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: ratio || "4 / 3",
        borderRadius: rounded,
        overflow: "hidden",
        ...(src ? {} : bg),
      }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? ""}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: `oklch(40% 0.08 ${tone})`,
            opacity: 0.32,
          }}
        >
          <Icon name={glyph} size="44%" stroke={1.1} />
        </div>
      )}
      {label && !src && (
        <span
          style={{
            position: "absolute",
            left: 10,
            bottom: 10,
            fontFamily: "var(--mono)",
            fontSize: 10,
            letterSpacing: ".06em",
            textTransform: "uppercase",
            color: `oklch(38% 0.06 ${tone})`,
            background: "oklch(100% 0 0 / .6)",
            padding: "3px 7px",
            borderRadius: 6,
            backdropFilter: "blur(2px)",
          }}
        >
          {label}
        </span>
      )}
      {badge}
      {children}
    </div>
  );
}

/* ---------------- Section heading ---------------- */
export function SectionHead({
  title,
  sub,
  right,
}: {
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "end",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 16,
      }}
    >
      <div>
        <h2
          style={{
            fontFamily: "var(--display)",
            fontSize: 24,
            fontWeight: 700,
            margin: 0,
            letterSpacing: "-.01em",
          }}
        >
          {title}
        </h2>
        {sub && (
          <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 14 }}>
            {sub}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}

/* ---------------- Page heading (display font) ---------------- */
export function PageTitle({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <h1
      style={{
        fontFamily: "var(--display)",
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: "-.01em",
        margin: 0,
        ...style,
      }}
    >
      {children}
    </h1>
  );
}
