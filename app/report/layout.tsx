import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "তথ্য সংশোধন রিপোর্ট",
  description:
    "ভুল তথ্য দেখছেন? সিরাজগঞ্জ সেবায় ডাক্তার, হাসপাতাল, সরকারি অফিস বা ইউটিলিটি সেবার তথ্যে ভুল পেলে আমাদের জানান — আমরা দ্রুত যাচাই ও সংশোধন করি।",
  alternates: { canonical: "/report" },
  openGraph: {
    title: "তথ্য সংশোধন রিপোর্ট | সিরাজগঞ্জ সেবা",
    description:
      "ভুল তথ্য দেখছেন? আমাদের জানান — আপনার একটি রিপোর্ট হাজার মানুষকে সাহায্য করতে পারে।",
    url: "/report",
    type: "website",
  },
};

export default function ReportLayout({ children }: { children: ReactNode }) {
  return children;
}
