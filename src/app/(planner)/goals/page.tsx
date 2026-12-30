import type { Metadata } from "next";
import { GoalsPage } from "@/features/goals/goals-page";

export const metadata: Metadata = { title: "Goals" };

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <GoalsPage />;
}
