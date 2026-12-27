import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Altersvorsorge 2027 – Förderrechner",
  description:
    "Rechner für das Altersvorsorgedepot ab 2027: Zulagen, Steuererstattung, Kapital mit 67 und Auszahlungswege. Unverbindliche Orientierung, keine Steuerberatung.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
