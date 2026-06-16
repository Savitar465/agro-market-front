import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Hanken_Grotesk,
  Spline_Sans_Mono,
} from "next/font/google";
import "./globals.css";
import type React from "react";
import Navbar from "@/components/layout/Navbar";
import { AuthProvider } from "@/lib/auth/auth-context";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/lib/toast";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = Spline_Sans_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "AgroMarket — Del campo a tu mesa",
  description:
    "El mercado que conecta a productores bolivianos con tu mesa. Fresco, justo y local.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}
      >
        <AuthProvider>
          <ToastProvider>
            <StoreProvider>
              <Navbar>{children}</Navbar>
            </StoreProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
