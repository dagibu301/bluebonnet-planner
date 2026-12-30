import { Home } from "@/features/home/home";

// Los datos viven en el navegador: el servidor no tiene esta página para validarla.
export const instant = false;

export default function Page() {
  return <Home />;
}
