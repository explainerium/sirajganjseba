import { SITE_NAME_BN } from "@/lib/constants";

type LogoVariant = "full" | "mark" | "white";
type LogoSize = "sm" | "md" | "lg";

type LogoProps = {
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
};

const MARK_SIZE: Record<LogoSize, string> = {
  sm: "w-6 h-6 text-[11px]",
  md: "w-8 h-8 text-sm",
  lg: "w-12 h-12 text-xl",
};

const LABEL_SIZE: Record<LogoSize, string> = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-2xl",
};

function Mark({ size, white = false }: { size: LogoSize; white?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`${MARK_SIZE[size]} inline-flex items-center justify-center rounded-full font-bold leading-none shrink-0 ${
        white
          ? "bg-white text-primary"
          : "bg-primary text-white"
      }`}
    >
      সি
    </span>
  );
}

export function Logo({
  variant = "full",
  size = "md",
  className = "",
}: LogoProps) {
  if (variant === "mark") {
    return (
      <span className={className}>
        <Mark size={size} />
        <span className="sr-only">{SITE_NAME_BN}</span>
      </span>
    );
  }

  const white = variant === "white";

  return (
    <span
      className={`inline-flex items-center gap-2 font-display font-bold ${LABEL_SIZE[size]} ${
        white ? "text-white" : "text-primary"
      } ${className}`}
    >
      <Mark size={size} white={white} />
      <span>{SITE_NAME_BN}</span>
    </span>
  );
}
