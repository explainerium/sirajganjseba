import Link from "next/link";
import { Logo } from "@/components/branding/Logo";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { NAV_LINKS } from "@/lib/constants";
import { getLocale } from "@/lib/i18n/translate";
import { getMenuItems, type NavigationItemRow } from "@/lib/navigation";

function fallbackHeaderItems(): NavigationItemRow[] {
  return NAV_LINKS.map((l, i) => ({
    id: -(i + 1),
    menu_id: -1,
    parent_id: null,
    label_bn: l.labelBn,
    label_en: l.labelEn,
    url: l.href,
    icon: null,
    open_in_new_tab: false,
    is_visible: true,
    display_order: i + 1,
    required_role: null,
  }));
}

export async function Header() {
  const locale = await getLocale();
  const dbItems = await getMenuItems("header_main");
  const items = dbItems.length > 0 ? dbItems : fallbackHeaderItems();
  const homeAria =
    locale === "en" ? "Sirajganj Seba - Home" : "সিরাজগঞ্জ সেবা - হোম";

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={homeAria}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
        >
          <Logo variant="full" size="md" />
        </Link>

        <div className="flex items-center gap-3">
          <nav className="hidden md:flex items-center gap-1" aria-label="Main">
            {items.map((item) => {
              const label =
                locale === "en" && item.label_en ? item.label_en : item.label_bn;
              return (
                <Link
                  key={item.id}
                  href={item.url}
                  target={item.open_in_new_tab ? "_blank" : undefined}
                  rel={
                    item.open_in_new_tab ? "noopener noreferrer" : undefined
                  }
                  className="px-3 lg:px-4 py-2 rounded-lg text-ink-muted hover:text-primary hover:bg-primary-50 transition-colors font-medium"
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
