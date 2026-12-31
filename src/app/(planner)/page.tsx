import { Home } from "@/features/home/home";
import { landingMetadata } from "@/i18n/landing";

export const metadata = landingMetadata("en");

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <Home />;
}
