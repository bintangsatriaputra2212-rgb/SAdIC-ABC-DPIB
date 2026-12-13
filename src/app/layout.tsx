import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Art Of Building Community - DPIB | Portal Aspirasi",
  description:
    "Sistem aspirasi dan komunikasi ekstrakurikuler Art Of Building Community (DPIB).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
