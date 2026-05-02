import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "accent" | "emergency" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-light focus-visible:ring-primary",
  accent:
    "bg-accent text-white hover:bg-accent-dark focus-visible:ring-accent",
  emergency:
    "bg-emergency text-white hover:brightness-110 focus-visible:ring-emergency",
  ghost:
    "bg-transparent text-primary hover:bg-primary-50 focus-visible:ring-primary",
  outline:
    "bg-transparent text-primary border border-primary hover:bg-primary-50 focus-visible:ring-primary",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-sm px-4 py-2 min-h-[48px] rounded-lg",
  md: "text-base px-5 py-2.5 min-h-[48px] rounded-xl",
  lg: "text-lg px-6 py-3.5 min-h-[56px] rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        "inline-flex items-center justify-center gap-2 font-semibold transition-all",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
