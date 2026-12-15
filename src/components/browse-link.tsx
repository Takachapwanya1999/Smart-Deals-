"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

// Only fully prefetch catalogue pages with stable, public copy. The rest
// keep Next's partial prefetching, or opt out for account and filter links.
export function BrowseLink({
  href,
  children,
  className,
  current,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  current?: boolean;
}) {
  const [intent, setIntent] = useState("");
  const catalogue =
    href === "/about" ||
    href === "/privacy-policy" ||
    href === "/services" ||
    href.startsWith("/services/");
  const privatePage = href === "/track" || href.startsWith("/portal");
  function prepare() {
    if (current || privatePage) return;
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (!connection?.saveData && !connection?.effectiveType?.includes("2g")) {
      setIntent(href);
    }
  }
  return (
    <Link
      href={href}
      className={className}
      aria-current={current ? "page" : undefined}
      prefetch={intent === href ? catalogue || null : false}
      onPointerEnter={prepare}
      onFocus={prepare}
      onTouchStart={prepare}
    >
      {children}
    </Link>
  );
}
