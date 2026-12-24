import type { Metadata, Viewport } from "next";
import { Heebo, Oswald } from "next/font/google";
import "./globals.css";

const heebo = Heebo({ subsets: ["hebrew", "latin"], variable: "--font-heebo", display: "swap" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap" });

export const metadata: Metadata = {
  title: { default: "UNIQUE – ניהול", template: "%s | UNIQUE" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0e0d0b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${oswald.variable}`}>
      <body className="min-h-svh font-sans">{children}</body>
    </html>
  );
}
