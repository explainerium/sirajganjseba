import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Props = {
  name: string | null | undefined;
  className?: string;
  fallback?: string;
};

export function DynamicIcon({ name, className, fallback }: Props) {
  const Icon =
    name && (Icons as unknown as Record<string, LucideIcon>)[name]
      ? (Icons as unknown as Record<string, LucideIcon>)[name]
      : null;
  if (!Icon) {
    return fallback ? (
      <span className={className} aria-hidden="true">
        {fallback}
      </span>
    ) : null;
  }
  return <Icon className={className} aria-hidden="true" />;
}
