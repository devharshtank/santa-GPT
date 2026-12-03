import type { Metadata, Viewport } from "next";
import "@fontsource/press-start-2p";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { siteUrl } from "@/lib/site";



export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Santa GPT: A Pixel-Art Christmas Gift Quest",
    template: "%s | Santa GPT",
  },
  description:
    "Play a retro Christmas adventure. Santa's AI workshop turns what you know about someone into personal gift ideas that fit your budget in INR.",
  keywords: ["Christmas gift ideas", "AI gift finder", "Secret Santa gifts", "gift recommendations India", "gifts under 1000", "pixel art game"],
  applicationName: "Santa GPT",
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_IN",
    title: "Santa GPT: A Pixel-Art Christmas Gift Quest",
    description: "Visit Santa's village and let his AI workshop find a thoughtful gift within your budget.",
    siteName: "Santa GPT",
  },
  twitter: {
    card: "summary_large_image",
    title: "Santa GPT: A Pixel-Art Christmas Gift Quest",
    description: "Visit Santa's village and let his AI workshop find a thoughtful gift within your budget.",
  },
  robots: { index: true, follow: true },
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "kcFs2WB6bKfUVF88O-IhUky15kQNNV-UE7MB8ghoNsQ" },
};

export const viewport: Viewport = {
  themeColor: "#0b1d3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-night antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
