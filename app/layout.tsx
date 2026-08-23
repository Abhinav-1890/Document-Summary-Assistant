import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Document Summary Assistant",
  description: "Upload a PDF or scanned document and get a faithful, structured summary.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-body antialiased">{children}</body>
    </html>
  );
}
