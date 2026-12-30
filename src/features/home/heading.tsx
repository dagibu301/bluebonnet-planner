import Link from "next/link";
import type { ReactNode } from "react";

/** Title of a home page section, with a link to its own page. */
export function Heading({ children, href, link }: { children: ReactNode; href: string; link: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-2xl">{children}</h2>
      <Link href={href} className="rounded-md py-2 font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-current">
        {link}
      </Link>
    </div>
  );
}
