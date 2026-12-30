import type { Metadata } from "next";
import { BooksPage } from "@/features/books/books-page";

export const metadata: Metadata = { title: "Books" };

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <BooksPage />;
}
