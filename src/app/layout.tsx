import type { Metadata } from "next";
import localFont from "next/font/local";
import { FloatingAiAssistant } from "@/components/FloatingAiAssistant";
import "./globals.css";

const cormorant = localFont({
  src: "./fonts/cormorant-garamond.woff2",
  variable: "--font-cormorant",
  weight: "400 700",
  display: "swap",
});

const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aarohan Microgreens — Fresh Botanical Greens & Everyday Nutrition",
  description:
    "Locally cultivated fresh microgreens—Radish, Broccoli, Sunflower, Mustard, Fenugreek, and Pea Shoots—for households, cafes, restaurants, and juice bars via neighbourhood pickup hubs.",
  keywords: [
    "Aarohan Microgreens",
    "fresh microgreens",
    "radish microgreens",
    "broccoli microgreens",
    "sunflower shoots",
    "methi shoots",
    "B2B microgreens",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} antialiased`}
    >
      <body className="min-h-screen bg-cream-50 text-forest-950 selection:bg-forest-700 selection:text-cream-50">
        {children}
        <FloatingAiAssistant />
      </body>
    </html>
  );
}
