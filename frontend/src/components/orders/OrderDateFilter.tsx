"use client";

import { Button } from "@/components/ui";

type OrderDateFilterProps = {
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
};

/** Date-range filter (desde/hasta) for the order history pages. */
export default function OrderDateFilter({
  from,
  to,
  onFromChange,
  onToChange,
}: OrderDateFilterProps) {
  return (
    <div
      style={{
        marginTop: 24,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-end",
        gap: 14,
      }}
    >
      <div>
        <label className="agro-label" htmlFor="order-filter-from">
          Desde
        </label>
        <input
          id="order-filter-from"
          type="date"
          value={from}
          max={to || undefined}
          onChange={(event) => onFromChange(event.target.value)}
          className="agro-field"
          style={{ width: "auto" }}
        />
      </div>
      <div>
        <label className="agro-label" htmlFor="order-filter-to">
          Hasta
        </label>
        <input
          id="order-filter-to"
          type="date"
          value={to}
          min={from || undefined}
          onChange={(event) => onToChange(event.target.value)}
          className="agro-field"
          style={{ width: "auto" }}
        />
      </div>
      {from || to ? (
        <Button
          variant="outline"
          size="sm"
          icon="x"
          onClick={() => {
            onFromChange("");
            onToChange("");
          }}
        >
          Limpiar
        </Button>
      ) : null}
    </div>
  );
}
