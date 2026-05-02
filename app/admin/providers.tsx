"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { AdminRole } from "@/lib/permissions";

type AdminContextValue = {
  id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
};

const AdminContext = createContext<AdminContextValue | null>(null);

type AdminProviderProps = {
  value: AdminContextValue;
  children: ReactNode;
};

export function AdminProvider({ value, children }: AdminProviderProps) {
  const memoized = useMemo(() => value, [value.id, value.role, value.email, value.full_name]);
  return (
    <AdminContext.Provider value={memoized}>{children}</AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside <AdminProvider>");
  }
  return ctx;
}

export function useAdminRole(): AdminRole {
  return useAdmin().role;
}
