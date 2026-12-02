import type { Metadata, Viewport } from "next";
import "@fontsource/anton/400.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chromatic Flux — The Molten Point Cloud",
  description:
    "An immersive audiovisual night where liquid chrome becomes light. Lineup, journey and passes for Chromatic Flux, Edition 001.",
  openGraph: {
    title: "Chromatic Flux — The Molten Point Cloud",
    description: "Liquid chrome becomes light. One night, three rooms, nine hours.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
