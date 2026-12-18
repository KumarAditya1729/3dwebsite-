import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Instrument_Serif,
  JetBrains_Mono,
  Manrope,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import "./convrse.css";
import { GlobalNavigation } from "@/components/GlobalNavigation";
import { GlobalFooter } from "@/components/GlobalFooter";
import { GlobalMotionProvider } from "@/components/GlobalMotionProvider";
import { CinematicTransition, IntroCurtain } from "@/components/CinematicTransition";
import { SITE_INFO } from "@/data/site";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_INFO.shortName} Spaces | Experience Centre & 360° Architectural Walkthrough`,
    template: `%s | ${SITE_INFO.shortName}`,
  },
  description: SITE_INFO.aboutSummary,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${instrumentSerif.variable} ${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-charcoal-900 focus:px-4 focus:py-2 focus:text-xs focus:text-stone-50"
        >
          Skip to main content
        </a>
        <GlobalMotionProvider>
          <IntroCurtain />
          <GlobalNavigation />
          <main id="main-content" className="flex-1 flex flex-col">
            <CinematicTransition>{children}</CinematicTransition>
          </main>
          <GlobalFooter />
        </GlobalMotionProvider>
      </body>
    </html>
  );
}
