import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShipRoom · Cursor Build Night Accra",
  description:
    "Live build board for Cursor Build Night Accra — who is building, who needs help, and what is ready to demo.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
