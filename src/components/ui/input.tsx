import * as React from "react";

import { cn } from "@/lib/utils";

type InputProps = React.ComponentProps<"input"> & {
  variant?: "box" | "underline";
};

function Input({ className, type, variant = "box", ...props }: InputProps) {
  const common =
    "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground";

  const boxVariant = cn(
    "dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none",
    "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"
  );

  const underlineVariant = cn(
    "bg-transparent dark:bg-transparent flex h-10 w-full min-w-0 px-0 py-2 text-base md:text-sm outline-none",
    "border-0 border-b border-input rounded-none transition-colors",
    "focus-visible:border-b-2 focus-visible:border-ring",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-invalid:border-destructive"
  );

  const variantClasses =
    variant === "underline" ? underlineVariant : boxVariant;

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(common, variantClasses, className)}
      {...props}
    />
  );
}

export { Input };
