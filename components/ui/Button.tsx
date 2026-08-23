import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-medium tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  const variants = {
    primary: "bg-accent text-paper hover:bg-[#963026] disabled:hover:bg-accent",
    secondary:
      "border border-rule bg-transparent text-ink hover:border-ink disabled:hover:border-rule",
  };

  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
