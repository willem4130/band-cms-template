import type { Metadata } from "next";
import { allFontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Music Industry Website Template",
  description: "Professional, customizable website template for musicians, bands, DJs, and music industry professionals",
  keywords: ["music", "band", "artist", "DJ", "musician", "website", "template"],
  authors: [{ name: "Music Template Studio" }],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${allFontVariables} antialiased theme-neonVoltage dark`}>
        {/* ThemeProvider temporarily disabled to test if it's the cause */}
        {children}
      </body>
    </html>
  );
}