import type { Metadata } from "next";
import { HabitsPage } from "@/features/habits/habits-page";

export const metadata: Metadata = { title: "Habits" };

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <HabitsPage />;
}
