"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DynamicIcon } from "@/components/layout/DynamicIcon";

export type MobileNavItem = {
  id: number;
  href: string;
  label: string;
  icon: string | null;
  openInNewTab: boolean;
};

type Props = {
  items: MobileNavItem[];
};

export function MobileBottomNavClient({ items }: Props) {
  const pathname = usePathname();
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border shadow-[0_-2px_12px_rgba(0,0,0,0.04)]"
    >
      <ul
        className="grid"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.href) ?? false;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                className={[
                  "flex flex-col items-center justify-center gap-1 py-2 min-h-[56px] transition-colors",
                  active ? "text-primary" : "text-ink-subtle hover:text-primary",
                ].join(" ")}
                aria-current={active ? "page" : undefined}
              >
                <DynamicIcon
                  name={item.icon}
                  className="h-5 w-5"
                  fallback="•"
                />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
