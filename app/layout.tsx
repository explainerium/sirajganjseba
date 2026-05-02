import type { Metadata, Viewport } from "next";
import { Fraunces, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { SchemaMarkup } from "@/components/seo/SchemaMarkup";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SITE_NAME_BN, SITE_TAGLINE_BN, SITE_URL } from "@/lib/constants";
import { getLocale } from "@/lib/i18n/translate";
import { LOCALE_HTML_LANG } from "@/lib/i18n/config";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const SITE_TITLE_DEFAULT =
  "সিরাজগঞ্জ সেবা - ডাক্তার, হাসপাতাল, সরকারি অফিস ও জরুরি সেবা";
const SITE_DESCRIPTION =
  "সিরাজগঞ্জ জেলার সকল গুরুত্বপূর্ণ সেবার তথ্য এক জায়গায় - বিশেষজ্ঞ ডাক্তার, হাসপাতাল ও ক্লিনিক, সরকারি অফিস, ইউটিলিটি এবং জরুরি যোগাযোগ। সম্পূর্ণ বিনামূল্যে।";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE_DEFAULT,
    template: `%s | ${SITE_NAME_BN}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME_BN,
  keywords: [
    "সিরাজগঞ্জ",
    "সিরাজগঞ্জ সেবা",
    "ডাক্তার",
    "হাসপাতাল",
    "সরকারি অফিস",
    "জরুরি নম্বর",
    "বিদ্যুৎ",
    "গ্যাস",
    "ইন্টারনেট",
    "sirajganj",
    "sirajganj doctor",
    "sirajganj hospital",
    "sirajganj emergency",
  ],
  authors: [{ name: "Sirajganj Seba Team" }],
  creator: "Explainerium",
  publisher: SITE_NAME_BN,
  openGraph: {
    type: "website",
    locale: "bn_BD",
    alternateLocale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME_BN,
    title: `${SITE_NAME_BN} - ${SITE_TAGLINE_BN}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: SITE_NAME_BN,
        type: "image/svg+xml",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME_BN,
    description: SITE_TAGLINE_BN,
    images: ["/og-image.svg"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#164863",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const skipLinkLabel =
    locale === "en" ? "Skip to main content" : "মূল কন্টেন্টে যান";
  return (
    <html
      lang={LOCALE_HTML_LANG[locale]}
      suppressHydrationWarning
      className={`${fraunces.variable} ${hindSiliguri.variable} h-full`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#fdfcf9] text-ink antialiased"
      >
        <LanguageProvider initialLocale={locale}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:font-semibold focus:shadow-lg"
          >
            {skipLinkLabel}
          </a>
          <HideOnAdmin>
            <Header />
          </HideOnAdmin>
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
          <HideOnAdmin>
            <MobileBottomNav />
          </HideOnAdmin>
          <HideOnAdmin>
            <div className="h-20 md:h-0" aria-hidden="true" />
          </HideOnAdmin>
          <SchemaMarkup type="WebSite" />
          <SchemaMarkup type="Organization" />
        </LanguageProvider>
      </body>
    </html>
  );
}
