import { SITE_NAME_BN, SITE_URL } from "@/lib/constants";

type PhysicianInput = {
  name: string;
  slug: string;
  specialty?: string | null;
  telephone?: string | null;
  addressLocality?: string | null;
  image?: string | null;
};

type HospitalInput = {
  name: string;
  slug: string;
  telephone?: string | null;
  address?: string | null;
  addressLocality?: string | null;
  numberOfBeds?: number | null;
  openingHours?: string[] | null;
};

type GovOfficeInput = {
  name: string;
  slug: string;
  telephone?: string | null;
  address?: string | null;
  addressLocality?: string | null;
  openingHours?: string[] | null;
  areaServed?: string | null;
};

type BreadcrumbItem = { name: string; href: string };

type SchemaProps =
  | { type: "Physician"; data: PhysicianInput }
  | { type: "Hospital"; data: HospitalInput }
  | { type: "GovernmentOffice"; data: GovOfficeInput }
  | { type: "WebSite" }
  | { type: "Organization" }
  | { type: "BreadcrumbList"; items: BreadcrumbItem[] };

function buildSchema(props: SchemaProps): object {
  switch (props.type) {
    case "Physician": {
      const d = props.data;
      return {
        "@context": "https://schema.org",
        "@type": "Physician",
        name: d.name,
        url: `${SITE_URL}/doctors/${d.slug}`,
        ...(d.specialty ? { medicalSpecialty: d.specialty } : {}),
        ...(d.telephone ? { telephone: d.telephone } : {}),
        ...(d.addressLocality
          ? {
              address: {
                "@type": "PostalAddress",
                addressLocality: d.addressLocality,
                addressRegion: "Sirajganj",
                addressCountry: "BD",
              },
            }
          : {}),
        ...(d.image ? { image: d.image } : {}),
      };
    }
    case "Hospital": {
      const h = props.data;
      return {
        "@context": "https://schema.org",
        "@type": "Hospital",
        name: h.name,
        url: `${SITE_URL}/hospitals/${h.slug}`,
        ...(h.telephone ? { telephone: h.telephone } : {}),
        ...(h.address || h.addressLocality
          ? {
              address: {
                "@type": "PostalAddress",
                ...(h.address ? { streetAddress: h.address } : {}),
                ...(h.addressLocality
                  ? { addressLocality: h.addressLocality }
                  : {}),
                addressRegion: "Sirajganj",
                addressCountry: "BD",
              },
            }
          : {}),
        ...(h.numberOfBeds ? { numberOfBeds: h.numberOfBeds } : {}),
        ...(h.openingHours?.length
          ? { openingHours: h.openingHours }
          : {}),
      };
    }
    case "GovernmentOffice": {
      const o = props.data;
      return {
        "@context": "https://schema.org",
        "@type": "GovernmentOffice",
        name: o.name,
        url: `${SITE_URL}/gov-offices/${o.slug}`,
        ...(o.telephone ? { telephone: o.telephone } : {}),
        ...(o.address || o.addressLocality
          ? {
              address: {
                "@type": "PostalAddress",
                ...(o.address ? { streetAddress: o.address } : {}),
                ...(o.addressLocality
                  ? { addressLocality: o.addressLocality }
                  : {}),
                addressRegion: "Sirajganj",
                addressCountry: "BD",
              },
            }
          : {}),
        ...(o.openingHours?.length ? { openingHours: o.openingHours } : {}),
        ...(o.areaServed ? { areaServed: o.areaServed } : {}),
      };
    }
    case "WebSite":
      return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME_BN,
        url: SITE_URL,
        inLanguage: "bn-BD",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      };
    case "Organization":
      return {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: SITE_NAME_BN,
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.svg`,
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Sirajganj District",
        },
      };
    case "BreadcrumbList":
      return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: props.items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.name,
          item: item.href.startsWith("http")
            ? item.href
            : `${SITE_URL}${item.href}`,
        })),
      };
  }
}

export function SchemaMarkup(props: SchemaProps) {
  const schema = buildSchema(props);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
