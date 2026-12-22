import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground font-semibold hover:opacity-88",
        // Cobalt means "the AI does this". Nothing that is not an AI action uses it.
        ai: "bg-ai text-ai-foreground font-semibold hover:bg-ai-hover",
        aiSoft: "bg-ai-surface text-ai hover:bg-ai/15",
        onInk: "bg-ink-foreground text-ink font-semibold hover:opacity-88",
        destructive: "bg-destructive text-white hover:opacity-88",
        outline: "border bg-card hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-foreground underline decoration-foreground/35 underline-offset-4 hover:decoration-foreground",
      },
      // Touch targets are at least 44px on a coarse pointer (PRODUCT.md, Accessibility).
      size: {
        default: "h-10 px-4 has-[>svg]:px-3.5 pointer-coarse:h-11",
        sm: "h-9 gap-1.5 px-3 text-[0.8125rem] has-[>svg]:px-2.5 pointer-coarse:h-11",
        lg: "h-11 rounded-[0.75rem] px-5 text-[0.9375rem] has-[>svg]:px-4.5",
        icon: "size-10 pointer-coarse:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
