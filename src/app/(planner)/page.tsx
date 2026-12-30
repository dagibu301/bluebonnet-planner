import { Home } from "@/features/home/home";

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <Home />;
}
