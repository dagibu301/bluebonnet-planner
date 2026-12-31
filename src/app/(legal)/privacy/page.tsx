import { LegalPage, legalMetadata } from "@/features/legal/legal-page";

export const metadata = legalMetadata("privacy", "en");

export default function PrivacyPage() {
  return <LegalPage document="privacy" language="en" />;
}
