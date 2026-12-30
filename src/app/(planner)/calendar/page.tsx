import type { Metadata } from "next";
import { CalendarPage } from "@/features/calendar/calendar-page";

export const metadata: Metadata = { title: "Calendar" };

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <CalendarPage />;
}
