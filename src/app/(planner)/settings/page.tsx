import type { Metadata } from "next";
import { SettingsPage } from "@/features/settings/settings-page";

export const metadata: Metadata = { title: "Settings" };

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <SettingsPage />;
}
