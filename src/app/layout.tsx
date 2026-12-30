import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_NAME } from "@/app-info";
import { sceneForHour } from "@/domain/dates";
import "./globals.css";

const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "100 900",
  variable: "--font-hanken",
});
const young = localFont({ src: "./fonts/young-serif.woff2", weight: "400", variable: "--font-young" });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Your day, habits, goals and books in one calm place.",
  // Private for now. Remove this line the day you open it to the public.
  robots: { index: false, follow: false },
};

// Paints the theme for the current hour before the app loads, so it doesn't flash light at night.
const paintScene = `document.documentElement.dataset.scene=(${sceneForHour.toString()})(new Date().getHours())`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${hanken.variable} ${young.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: paintScene }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
