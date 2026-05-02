import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SchemaMarkup } from "@/components/seo/SchemaMarkup";

export type Crumb = { name: string; href: string };

type Props = {
  items: Crumb[];
};

export function Breadcrumbs({ items }: Props) {
  if (items.length === 0) return null;
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1.5 text-sm text-ink-subtle flex-wrap">
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={`${item.href}-${i}`} className="flex items-center gap-1.5">
                {i > 0 ? (
                  <ChevronRight
                    className="h-3.5 w-3.5 text-ink-subtle/60 shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
                {isLast ? (
                  <span className="text-ink font-medium truncate max-w-[16rem]">
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="hover:text-primary hover:underline"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <SchemaMarkup type="BreadcrumbList" items={items} />
    </>
  );
}
