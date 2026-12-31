import Link from "next/link";
import { cn } from "@/lib/cn";
import { POINT_ICON_COMPONENTS } from "@/components/pages/schools/point-icons";
import { ICON_COLOURS, type SchoolsPoint } from "@/components/pages/schools/schools-content";
import { StyledParagraphs } from "@/components/pages/site-wide/styled-text";

/** One point: a coloured line icon over a title and a sentence. No box around it. */
export function EnquiryPoint({ point }: { point: SchoolsPoint }) {
  const Icon = POINT_ICON_COMPONENTS[point.icon];
  return (
    <li>
      <Icon aria-hidden="true" strokeWidth={2.25} className={cn("size-11", ICON_COLOURS[point.colour].className)} />
      <h3 className="mt-5 font-rounded text-2xl leading-tight font-black text-tl-ink">{point.title}</h3>
      <div className="mt-3 text-lg leading-relaxed text-tl-ink-2">
        <StyledParagraphs text={point.text} />
      </div>
    </li>
  );
}

/** The line at the end of the page that points to the other page. */
export function OtherLine({ text, link }: { text: string; link: { label: string; url: string } | null }) {
  if (!link) return <div className="pb-24" />;
  return (
    <p className="px-6 pt-6 pb-24 text-center text-lg text-tl-ink-2">
      {text}{" "}
      <Link href={link.url} className="font-extrabold text-tl-blue-text underline underline-offset-4 hover:text-tl-blue-dark">
        {link.label}
      </Link>
    </p>
  );
}
