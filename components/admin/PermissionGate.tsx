"use client";

import type { ReactNode } from "react";
import { useAdminRole } from "@/app/admin/providers";
import {
  hasAnyPermission,
  hasPermission,
  type Permission,
} from "@/lib/permissions";

type PermissionGateProps = {
  permission?: Permission;
  anyOf?: Permission[];
  children: ReactNode;
  fallback?: ReactNode;
};

export function PermissionGate({
  permission,
  anyOf,
  children,
  fallback = null,
}: PermissionGateProps) {
  const role = useAdminRole();
  const allowed = permission
    ? hasPermission(role, permission)
    : anyOf
      ? hasAnyPermission(role, anyOf)
      : false;
  return <>{allowed ? children : fallback}</>;
}
