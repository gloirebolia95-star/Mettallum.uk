import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SADC Pre-Order & Supplier Fulfillment Portal",
  description:
    "Pre-order bakkies, trucks, excavators, and commodities with deposit tracking, supplier purchase orders, and live fulfillment status.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
