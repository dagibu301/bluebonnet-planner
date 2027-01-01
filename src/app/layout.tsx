import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_NAME, SITE_URL } from "@/app-info";
import { watchEarlyDraft } from "@/features/landing/early-draft";
import { firstPaint } from "@/infrastructure/local-storage/first-paint";
import "./globals.css";
import "./styles/motion.css";
import "./styles/painted-meadow.css";
import "./styles/grid-city.css";
import "./styles/paper-valley.css";
import "./styles/deep-reef.css";
import "./styles/little-cosmos.css";
import "./styles/lantern-alley.css";
import "./styles/gion-street.css";

const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "100 900",
  variable: "--font-hanken",
});
const young = localFont({ src: "./fonts/young-serif.woff2", weight: "400", variable: "--font-young" });
// Each of these is only downloaded by the style that uses it.
const jersey = localFont({
  src: "./fonts/jersey-10.woff2",
  weight: "400",
  variable: "--font-jersey",
  preload: false,
  adjustFontFallback: false,
  // Drawn small for its size: this brings it to the height of the other title font.
  declarations: [
    { prop: "size-adjust", value: "128%" },
    { prop: "ascent-override", value: "78%" },
    { prop: "descent-override", value: "20%" },
  ],
});

const fredoka = localFont({
  src: "./fonts/fredoka.woff2",
  weight: "300 700",
  variable: "--font-fredoka",
  preload: false,
});

const baloo = localFont({ src: "./fonts/baloo-2.woff2", weight: "400 800", variable: "--font-baloo", preload: false });

const righteous = localFont({ src: "./fonts/righteous.woff2", weight: "400", variable: "--font-righteous", preload: false });

const caveat = localFont({ src: "./fonts/caveat-brush.woff2", weight: "400", variable: "--font-caveat", preload: false });


const zen = localFont({ src: "./fonts/zen-antique.woff2", weight: "400", variable: "--font-zen", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Proves to Google Search Console that the site is ours. It has to stay.
  verification: { google: "PcojlvDszkyVUEw8iRjrqgO85YGrwnDBENuzfeEbZIU" },
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Your day, habits, goals and books in one calm place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${hanken.variable} ${young.variable} ${jersey.variable} ${fredoka.variable} ${baloo.variable} ${righteous.variable} ${caveat.variable} ${zen.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${firstPaint};${watchEarlyDraft}` }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
