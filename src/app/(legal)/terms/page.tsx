import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export const metadata = legalMetadata("terms", "en");

export default function TermsPage() {
  return <LegalPage document="terms" language="en" />;
}
