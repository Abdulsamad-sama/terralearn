import { cva } from "class-variance-authority"

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding font-bold text-nav whitespace-nowrap transition-all duration-fast outline-none select-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-green text-paper hover:-translate-y-0.5 hover:bg-green-dark rounded-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2",
        dark:
          "bg-green text-paper hover:-translate-y-0.5 hover:bg-green-dark rounded-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 [&_span.arrow]:text-lime [&_span.arrow]:ml-2",
        outline:
          "border border-border-outline bg-transparent text-green hover:-translate-y-0.5 hover:bg-paper rounded-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2",
        light:
          "bg-lime text-green hover:-translate-y-0.5 hover:bg-lime/90 rounded-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2",
        navCta:
          "bg-green text-paper hover:-translate-y-0.5 hover:bg-green-dark rounded-[2px] px-[17px] py-[13px] focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 [&_span.arrow]:text-lime [&_span.arrow]:ml-2",
        secondary:
          "bg-lime text-green hover:-translate-y-0.5 rounded-none aria-expanded:bg-lime",
        ghost:
          "hover:bg-tint-programs hover:text-ink rounded-none",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link:
          "border-b border-border-link bg-transparent text-ink hover:text-rust transition-colors duration-fast font-bold text-nav pb-1 rounded-none inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 [&_span.arrow]:text-rust [&_span.arrow]:ml-2",
      },
      size: {
        default: "px-[19px] py-[15px] h-auto min-h-[44px]",
        cta: "px-[19px] py-[15px] h-auto min-h-[44px]",
        navCta: "px-[17px] py-[13px] h-auto min-h-[44px]",
        xs: "h-6 gap-1 px-2 text-xs",
        sm: "h-8 gap-1 px-3 text-xs",
        lg: "px-[22px] py-[16px] h-auto min-h-[48px]",
        icon: "size-8",
        "icon-xs": "size-6",
        "icon-sm": "size-7",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)
