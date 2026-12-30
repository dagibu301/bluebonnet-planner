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
  // Privado por ahora. Quita esta línea el día que lo abras al público.
  robots: { index: false, follow: false },
};

// Pinta el tema de la hora antes de que cargue la app, para que de noche no destelle en claro.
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
