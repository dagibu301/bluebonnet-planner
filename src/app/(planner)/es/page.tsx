import { landingMetadata } from "@/i18n/landing";

export const metadata = landingMetadata("es");

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

/** The landing page in Spanish, which PlannerRoot draws. Whoever already has a planner goes on to "/". */
export default function Page() {
  return null;
}
