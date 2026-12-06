import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  width?: "site" | "narrow";
  className?: string;
}

/**
 * Container primitive (max 1380px for "site", max 940px for "narrow").
 * Responsive horizontal padding: 22px at <=680px, 5% at <=900px, 5.6% above.
 */
export function Container({
  children,
  width = "site",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-[22px] max-mid:px-[5%] mid:px-[5.6%]",
        width === "narrow" ? "max-w-[940px]" : "max-w-[1380px]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

