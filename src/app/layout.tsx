import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Dulcería - Un Mundo de Dulces",
  description: "Dulces al detal y por mayor, mesas de dulces para eventos. Cotiza por WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#db2777",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-amber-50 text-stone-800 antialiased">{children}</body>
    </html>
  );
}