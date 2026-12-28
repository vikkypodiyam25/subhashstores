import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-br from-gold-200 via-gold to-gold-500 text-obsidian hover:saturate-125 font-semibold shadow-gold",
        goldOutline:
          "border border-gold/55 bg-obsidian/25 text-champagne hover:bg-gold/10 hover:border-gold hover:text-gold-100",
        destructive:
          "bg-rose-600/90 text-white hover:bg-rose-600 border border-rose-500/40",
        outline:
          "border border-charcoal-border bg-charcoal text-warm-white hover:border-gold/50 hover:text-gold",
        secondary:
          "bg-charcoal-light text-warm-white border border-charcoal-border hover:bg-charcoal-border/80",
        ghost:
          "text-soft-gray hover:text-gold hover:bg-gold/5",
        link: "text-gold underline-offset-4 hover:underline",
        whatsapp:
          "bg-[#1F8A4D] text-white hover:bg-[#19723F] border border-[#2AA45F]/50 font-medium",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-md px-8 text-base",
        icon: "h-10 w-10",
        iconSm: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
