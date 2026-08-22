import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold " +
    "transition-all duration-200 ease-premium disabled:pointer-events-none disabled:opacity-55 " +
    "active:translate-y-px [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand-600 text-white shadow-brand hover:bg-brand-700 hover:shadow-lift",
        secondary: "border border-line bg-elevated text-ink hover:border-brand-400 hover:text-brand-600",
        ghost: "text-ink-soft hover:bg-brand-500/10 hover:text-brand-600",
        subtle: "bg-brand-500/10 text-brand-700 hover:bg-brand-500/20",
        danger: "border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20",
        link: "text-brand-600 underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3.5 text-[0.83rem] [&_svg]:size-4",
        md: "h-11 px-5 text-[0.92rem] [&_svg]:size-[1.05rem]",
        lg: "h-[3.25rem] px-7 text-[1rem] [&_svg]:size-5",
        icon: "h-10 w-10 [&_svg]:size-[1.15rem]",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, block, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}

export type ButtonLinkProps = React.ComponentProps<typeof Link> &
  VariantProps<typeof buttonVariants>;

export function ButtonLink({ className, variant, size, block, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}

export { buttonVariants };
