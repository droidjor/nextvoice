
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NextVoice | Un mundo de voz",
    template: "%s | NextVoice",
  },
  description:
    "NextVoice conecta actores, locutores, directores, estudios y amantes del mundo de la voz.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
