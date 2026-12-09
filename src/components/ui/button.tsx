import type { ComponentProps } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Button({
  className,
  variant = "primary",
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "secondary" | "gold" }) {
  return (
    <button
      data-slot="button"
      className={cn(
        "button disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "blue",
        variant === "gold" && "gold",
        className,
      )}
      {...props}
    />
  );
}
