"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

type Props = {
  title: string;
  className?: string;
};

export function ShareButton({ title, className = "" }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const canNativeShare =
      typeof navigator !== "undefined" &&
      "share" in navigator &&
      typeof navigator.share === "function";

    if (canNativeShare) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      prompt("লিংক কপি করুন:", url);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      aria-label="শেয়ার করুন"
      className={`inline-flex items-center justify-center gap-2 border border-border text-ink-muted font-medium px-4 py-2.5 min-h-[44px] rounded-xl hover:text-primary hover:border-primary transition-all ${className}`}
    >
      {copied ? (
        <Check className="h-4 w-4 text-success" aria-hidden="true" />
      ) : (
        <Share2 className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? "কপি হয়েছে" : "শেয়ার"}
    </button>
  );
}
