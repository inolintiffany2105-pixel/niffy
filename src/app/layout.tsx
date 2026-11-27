import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ThreadMix — Good pieces. Great together.",
  description:
    "Thoughtful wardrobe essentials, made to mix. Find your next favorite pieces at ThreadMix.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
