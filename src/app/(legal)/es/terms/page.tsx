import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export const metadata = legalMetadata("terms", "es");

export default function TermsPage() {
  return <LegalPage document="terms" language="es" />;
}
