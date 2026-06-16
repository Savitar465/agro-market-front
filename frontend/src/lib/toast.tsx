"use client";

import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "@/components/ui";

export type ToastTone = "success" | "error" | "info";

type Toast = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastContextValue = {
  /** Show a transient toast. Defaults to a success tone. */
  toast: (message: string, tone?: ToastTone) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const TOAST_DURATION_MS = 3200;

const TONE_META: Record<
  ToastTone,
  { icon: "check" | "x" | "leaf"; color: string; background: string }
> = {
  success: { icon: "check", color: "#fff", background: "var(--primary)" },
  error: { icon: "x", color: "#fff", background: "var(--danger)" },
  info: { icon: "leaf", color: "#fff", background: "var(--ink)" },
};

export function ToastProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: ToastTone = "success") => {
      counter.current += 1;
      const id = counter.current;
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => dismiss(id), TOAST_DURATION_MS);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      success: (message: string) => toast(message, "success"),
      error: (message: string) => toast(message, "error"),
      info: (message: string) => toast(message, "info"),
    }),
    [toast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          pointerEvents: "none",
        }}
      >
        {toasts.map((item) => {
          const meta = TONE_META[item.tone];
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => dismiss(item.id)}
              className="agro-toast"
              style={{
                pointerEvents: "auto",
                display: "inline-flex",
                alignItems: "center",
                gap: 9,
                maxWidth: 360,
                padding: "11px 15px",
                borderRadius: 12,
                border: "none",
                textAlign: "left",
                cursor: "pointer",
                color: meta.color,
                background: meta.background,
                fontSize: 14,
                fontWeight: 600,
                boxShadow: "0 10px 30px oklch(0% 0 0 / .18)",
              }}
            >
              <Icon name={meta.icon} size={16} />
              <span>{item.message}</span>
            </button>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
