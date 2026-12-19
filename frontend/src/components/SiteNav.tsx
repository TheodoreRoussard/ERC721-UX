"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/chain-info", label: "Chaîne" },
  { href: "/fakeBayc", label: "FakeBAYC" },
  { href: "/fakeNefturians", label: "Nefturians" },
  { href: "/fakeMeebits", label: "Meebits" },
];

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Principale" className="flex gap-5 text-sm">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`transition-colors duration-150 ${active ? "font-medium text-ink" : "text-muted hover:text-ink"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
