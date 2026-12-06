import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

/**
 * Prose typography primitive for rich text and legal/editorial content:
 * - Serif headings: h2 (38px / text-prose-h2), h3 (22px / text-prose-h3)
 * - Body: 13px (text-body) with 1.8 line height and accessible muted-text color
 * - Underlined links with smooth color transition
 */
export function Prose({ children, className, ...props }: ProseProps) {
  return (
    <div
      className={cn(
        "max-w-[940px] text-body leading-[1.8] text-muted-text",
        "[&_h1]:mt-8 [&_h1]:mb-4 [&_h1]:font-serif [&_h1]:text-page-title [&_h1]:font-normal [&_h1]:text-ink",
        "[&_h2]:mt-7 [&_h2]:mb-3.5 [&_h2]:font-serif [&_h2]:text-prose-h2 [&_h2]:font-normal [&_h2]:text-ink",
        "[&_h3]:mt-9 [&_h3]:mb-2 [&_h3]:font-serif [&_h3]:text-prose-h3 [&_h3]:font-normal [&_h3]:text-ink",
        "[&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:font-serif [&_h4]:text-subtitle [&_h4]:font-normal [&_h4]:text-ink",
        "[&_p]:mb-4 [&_p]:text-body [&_p]:leading-[1.8] [&_p]:text-muted-text",
        "[&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-orange [&_blockquote]:bg-tint-note [&_blockquote]:p-6 [&_blockquote]:font-serif [&_blockquote]:text-subtitle [&_blockquote]:text-ink",
        "[&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6",
        "[&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6",
        "[&_li]:text-body [&_li]:leading-[1.8] [&_li]:text-muted-text",
        "[&_a]:border-b [&_a]:border-border-muted [&_a]:text-green [&_a]:transition-colors [&_a]:duration-fast hover:[&_a]:text-rust",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

