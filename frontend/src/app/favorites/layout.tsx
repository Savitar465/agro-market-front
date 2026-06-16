import type React from "react";
import RequireAuth from "@/components/auth/RequireAuth";

export default function FavoritesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RequireAuth>{children}</RequireAuth>;
}
