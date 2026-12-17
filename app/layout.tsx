import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DreamDrape.pk | Modern Pakistani Fashion",
  description: "Premium women's clothing, bags and accessories curated by DreamDrape Pakistan.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
