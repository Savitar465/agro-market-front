import type React from "react";
import RequireAuth from "@/components/auth/RequireAuth";

export default function CreateSellerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RequireAuth roles={["seller", "admin"]}>{children}</RequireAuth>;
}
