export const SITE_NAME_BN = "সিরাজগঞ্জ সেবা";
export const SITE_NAME_EN = "Sirajganj Seba";
export const SITE_TAGLINE_BN = "সিরাজগঞ্জের সকল সেবা এক জায়গায়";
export const NATIONAL_EMERGENCY = "999";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export type NavLink = {
  href: string;
  labelBn: string;
  labelEn: string;
};

export const NAV_LINKS: NavLink[] = [
  { href: "/", labelBn: "হোম", labelEn: "Home" },
  { href: "/doctors", labelBn: "ডাক্তার", labelEn: "Doctors" },
  { href: "/hospitals", labelBn: "হাসপাতাল", labelEn: "Hospitals" },
  { href: "/gov-offices", labelBn: "সরকারি অফিস", labelEn: "Offices" },
  { href: "/utilities", labelBn: "ইউটিলিটি", labelEn: "Utilities" },
  { href: "/emergency", labelBn: "জরুরি", labelEn: "Emergency" },
];

export type CategoryCard = {
  href: string;
  emoji: string;
  labelBn: string;
  labelEn: string;
  descBn: string;
};

export const CATEGORY_CARDS: CategoryCard[] = [
  {
    href: "/doctors",
    emoji: "🩺",
    labelBn: "ডাক্তার",
    labelEn: "Doctors",
    descBn: "বিশেষজ্ঞ ডাক্তার খুঁজুন",
  },
  {
    href: "/hospitals",
    emoji: "🏥",
    labelBn: "হাসপাতাল",
    labelEn: "Hospitals",
    descBn: "হাসপাতাল ও ক্লিনিক",
  },
  {
    href: "/gov-offices",
    emoji: "🏛️",
    labelBn: "সরকারি অফিস",
    labelEn: "Government Offices",
    descBn: "সরকারি সেবা ও অফিস",
  },
  {
    href: "/utilities",
    emoji: "⚡",
    labelBn: "ইউটিলিটি",
    labelEn: "Utilities",
    descBn: "বিদ্যুৎ, পানি, গ্যাস, ইন্টারনেট",
  },
  {
    href: "/ambulance",
    emoji: "🚑",
    labelBn: "অ্যাম্বুলেন্স",
    labelEn: "Ambulance",
    descBn: "জরুরি পরিবহন (১৯৯)",
  },
  {
    href: "/blood-banks",
    emoji: "🩸",
    labelBn: "রক্ত সংগ্রহ",
    labelEn: "Blood Banks",
    descBn: "ব্লাড ব্যাংক ও রক্তদাতা",
  },
  {
    href: "/emergency",
    emoji: "🚨",
    labelBn: "জরুরি নম্বর",
    labelEn: "Emergency",
    descBn: "জরুরি যোগাযোগ",
  },
];
