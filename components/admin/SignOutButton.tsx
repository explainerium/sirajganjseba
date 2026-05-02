"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export function SignOutButton({
  className = "",
}: {
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handle() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={loading}
      className={`inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors disabled:opacity-50 ${className}`}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {loading ? "লগআউট হচ্ছে..." : "লগআউট"}
    </button>
  );
}
