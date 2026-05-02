import { getMenuItems } from "@/lib/navigation";
import { getLocale } from "@/lib/i18n/translate";
import {
  MobileBottomNavClient,
  type MobileNavItem,
} from "@/components/layout/MobileBottomNavClient";

const FALLBACK_ITEMS_BN: MobileNavItem[] = [
  { id: -1, href: "/", label: "হোম", icon: "Home", openInNewTab: false },
  { id: -2, href: "/doctors", label: "ডাক্তার", icon: "Stethoscope", openInNewTab: false },
  { id: -3, href: "/search", label: "খুঁজুন", icon: "Search", openInNewTab: false },
  { id: -4, href: "/utilities", label: "ইউটিলিটি", icon: "Zap", openInNewTab: false },
  { id: -5, href: "/emergency", label: "জরুরি", icon: "Siren", openInNewTab: false },
];

const FALLBACK_ITEMS_EN: MobileNavItem[] = FALLBACK_ITEMS_BN.map((it) => ({
  ...it,
  label:
    it.href === "/"
      ? "Home"
      : it.href === "/doctors"
        ? "Doctors"
        : it.href === "/search"
          ? "Search"
          : it.href === "/utilities"
            ? "Utilities"
            : "Emergency",
}));

export async function MobileBottomNav() {
  const [dbItems, locale] = await Promise.all([
    getMenuItems("mobile_bottom"),
    getLocale(),
  ]);
  const items: MobileNavItem[] =
    dbItems.length > 0
      ? dbItems.map((it) => ({
          id: it.id,
          href: it.url,
          label: locale === "en" && it.label_en ? it.label_en : it.label_bn,
          icon: it.icon,
          openInNewTab: it.open_in_new_tab,
        }))
      : locale === "en"
        ? FALLBACK_ITEMS_EN
        : FALLBACK_ITEMS_BN;
  return <MobileBottomNavClient items={items} />;
}
