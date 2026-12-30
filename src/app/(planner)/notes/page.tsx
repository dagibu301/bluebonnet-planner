import type { Metadata } from "next";
import { NotesPage } from "@/features/notes/notes-page";

export const metadata: Metadata = { title: "Notes" };

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <NotesPage />;
}
