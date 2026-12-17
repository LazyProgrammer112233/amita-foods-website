import type { Metadata, Viewport } from "next";
import { Rozha_One, Tiro_Devanagari_Hindi, Marcellus, Mukta, Cormorant } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import GlowPointer from "@/components/GlowPointer";
import MotionToggle from "@/components/MotionToggle";
import WhatsAppFab from "@/components/WhatsAppFab";

const rozha = Rozha_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-rozha", display: "swap" });
const tiro = Tiro_Devanagari_Hindi({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-tiro", display: "swap" });
const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-marcellus", display: "swap" });
const mukta = Mukta({ weight: ["400", "500", "600", "700", "800"], subsets: ["latin", "devanagari"], variable: "--font-mukta", display: "swap" });
const cormorant = Cormorant({ style: ["italic"], weight: ["500", "600"], subsets: ["latin"], variable: "--font-cormorant", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://amitafoods.example"),
  title: { default: "Amita Foods | Atta, dals and pulses from Lucknow", template: "%s | Amita Foods" },
  description:
    "Amita Foods packs 30 kitchen staples: single-grain atta and millet flours, dals and pulses, makhana, sabudana and peanuts. Pure, unmixed, from Lucknow, Uttar Pradesh.",
  openGraph: { type: "website", siteName: "Amita Foods", images: ["/pouch/17-arhar-dal-front.webp"] },
};

export const viewport: Viewport = { themeColor: "#A93A1E" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${rozha.variable} ${tiro.variable} ${marcellus.variable} ${mukta.variable} ${cormorant.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="skip">Skip to content</a>
        <SmoothScroll />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <GlowPointer />
        <MotionToggle />
        <WhatsAppFab />
      </body>
    </html>
  );
}
