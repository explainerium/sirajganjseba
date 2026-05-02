import Link from "next/link";
import { Logo } from "@/components/branding/Logo";
import { NAV_LINKS, SITE_NAME_BN, SITE_TAGLINE_BN } from "@/lib/constants";
import { getMenuItems, type NavigationItemRow } from "@/lib/navigation";
import { getSettingString } from "@/lib/settings";

const FOOTER_LINKS_FALLBACK: NavigationItemRow[] = [
  ...NAV_LINKS,
  { href: "/ambulance", labelBn: "অ্যাম্বুলেন্স সেবা", labelEn: "Ambulance" },
  { href: "/blood-banks", labelBn: "রক্ত সংগ্রহ", labelEn: "Blood Banks" },
].map((l, i) => ({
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

const FOOTER_INFO_FALLBACK: NavigationItemRow[] = [
  { url: "/about", label_bn: "আমাদের সম্পর্কে", label_en: "About Us" },
  { url: "/report", label_bn: "তথ্য সংশোধন করুন", label_en: "Report" },
  { url: "/contact", label_bn: "যোগাযোগ", label_en: "Contact" },
].map((l, i) => ({
  id: -(100 + i),
  menu_id: -1,
  parent_id: null,
  label_bn: l.label_bn,
  label_en: l.label_en,
  url: l.url,
  icon: null,
  open_in_new_tab: false,
  is_visible: true,
  display_order: i + 1,
  required_role: null,
}));

export async function Footer() {
  const [
    dbFooterLinks,
    dbFooterInfo,
    tagline,
    aboutLine,
    copyright,
    facebookUrl,
    youtubeUrl,
  ] = await Promise.all([
    getMenuItems("footer_links"),
    getMenuItems("footer_info"),
    getSettingString("site_tagline_bn", SITE_TAGLINE_BN),
    getSettingString("footer_about", "এটি একটি জনসেবামূলক প্ল্যাটফর্ম"),
    getSettingString("footer_copyright", `© 2026 ${SITE_NAME_BN}`),
    getSettingString("facebook_url", ""),
    getSettingString("youtube_url", ""),
  ]);

  const footerLinks =
    dbFooterLinks.length > 0 ? dbFooterLinks : FOOTER_LINKS_FALLBACK;
  const footerInfo =
    dbFooterInfo.length > 0 ? dbFooterInfo : FOOTER_INFO_FALLBACK;

  return (
    <footer className="bg-primary text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="mb-3">
              <Logo variant="white" size="lg" />
            </div>
            <p className="text-white/80 text-sm leading-relaxed mb-2">
              {tagline}
            </p>
            <p className="text-white/70 text-sm leading-relaxed">
              {aboutLine}
            </p>
            {(facebookUrl || youtubeUrl) ? (
              <div className="mt-4 flex items-center gap-3 text-sm">
                {facebookUrl ? (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    Facebook
                  </a>
                ) : null}
                {youtubeUrl ? (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    YouTube
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <h2 className="font-semibold mb-4 text-white/95">দ্রুত লিংক</h2>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.url}
                    target={link.open_in_new_tab ? "_blank" : undefined}
                    rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
                    className="text-white/80 hover:text-white transition-colors text-sm"
                  >
                    {link.label_bn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold mb-4 text-white/95">তথ্য</h2>
            <ul className="space-y-2">
              {footerInfo.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.url}
                    target={link.open_in_new_tab ? "_blank" : undefined}
                    rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
                    className="text-white/80 hover:text-white transition-colors text-sm"
                  >
                    {link.label_bn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <p className="text-white/80 text-sm">{copyright}</p>
          <p className="text-white/60 text-xs max-w-xl">
            Data sourced from public directories. Report inaccuracies via our
            report form.
          </p>
        </div>
      </div>
    </footer>
  );
}
