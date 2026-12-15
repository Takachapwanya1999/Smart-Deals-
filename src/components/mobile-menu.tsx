"use client";
import { BrowseLink } from "@/components/browse-link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

function MenuPanel({
  mobile = false,
  children,
}: {
  mobile?: boolean;
  children: ReactNode;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: Event) => {
      const panel = menu.current;
      if (
        panel?.open &&
        event.target instanceof Node &&
        !panel.contains(event.target)
      )
        panel.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);
  return (
    <details
      ref={menu}
      className={mobile ? "mobile-nav" : undefined}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest("a"))
          e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && e.currentTarget.open) {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      {mobile ? (
        <summary aria-label="Navigation menu">
          <Menu />
          <X />
        </summary>
      ) : (
        <summary>
          Services <ChevronDown size={15} />
        </summary>
      )}
      {children}
    </details>
  );
}

export function Navigation({
  links,
  divisions,
  accounts,
}: {
  links: string[][];
  divisions: string[][];
  accounts: boolean;
}) {
  const path = usePathname();
  const item = ([name, href]: string[]) => (
    <BrowseLink key={href} href={href} current={path === href}>
      {name}
    </BrowseLink>
  );
  return (
    <>
      <nav aria-label="Main navigation" className="desktop-nav">
        <MenuPanel>
          <div className="dropdown">
            {item(["All services", "/services"])}
            {divisions.map(item)}
          </div>
        </MenuPanel>
        {links.map(item)}
      </nav>
      <BrowseLink href="/quote" className="button gold nav-quote">
        Start an enquiry <ArrowRight size={16} />
      </BrowseLink>
      <MenuPanel mobile>
        <nav aria-label="Mobile navigation">
          {item(["Services", "/services"])}
          {links.map(item)}
          {accounts && (
            <>
              {item(["Track a request", "/track"])}
              {item(["Client Portal", "/portal"])}
            </>
          )}
        </nav>
      </MenuPanel>
    </>
  );
}
