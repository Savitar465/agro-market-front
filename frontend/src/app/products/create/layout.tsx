import type React from "react";
import RequireAuth from "@/components/auth/RequireAuth";

export default function CreateProductLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RequireAuth roles={["seller", "admin"]}>{children}</RequireAuth>;
}
