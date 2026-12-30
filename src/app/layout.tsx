import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_NAME } from "@/app-info";
import { firstPaint } from "@/infrastructure/local-storage/first-paint";
import "./globals.css";

const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "100 900",
  variable: "--font-hanken",
});
const young = localFont({ src: "./fonts/young-serif.woff2", weight: "400", variable: "--font-young" });
// Only the Grid City style uses it, so the others don't download it.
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

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Your day, habits, goals and books in one calm place.",
  // Private for now. Remove this line the day you open it to the public.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${hanken.variable} ${young.variable} ${jersey.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: firstPaint }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
