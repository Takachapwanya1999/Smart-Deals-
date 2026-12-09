"use client";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useRef } from "react";
export function MobileMenu({
  links,
}: {
  links: { label: string; href: string }[];
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  return (
    <details
      className="mobile-nav"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          menu.current.open = false;
          menu.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Open navigation">
        <Menu />
      </summary>
      <nav aria-label="Mobile navigation">
        {links.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            {label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
