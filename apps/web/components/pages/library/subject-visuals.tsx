import Image from "next/image";
import {
  BookOpen,
  Calculator,
  Coins,
  Compass,
  FlaskConical,
  Globe,
  Heart,
  Landmark,
  Laptop,
  Leaf,
  Palette,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { classRanges, type LibrarySubject, type SubjectColour, type SubjectIcon } from "@/components/pages/library/library-content";

const ICONS: Record<SubjectIcon, LucideIcon> = {
  globe: Globe,
  calculator: Calculator,
  flask: FlaskConical,
  book: BookOpen,
  people: Users,
  landmark: Landmark,
  laptop: Laptop,
  palette: Palette,
  compass: Compass,
  leaf: Leaf,
  heart: Heart,
  coins: Coins,
};

/** Icon colour on its light tint. */
const COLOURS: Record<SubjectColour, string> = {
  blue: "bg-tl-blue-tint text-tl-blue",
  green: "bg-tl-success-tint text-tl-sea",
  orange: "bg-tl-orange-tint text-tl-orange-deep",
  rust: "bg-tl-rust-tint text-tl-rust",
  navy: "bg-tl-navy-tint text-tl-blue-dark",
  teal: "bg-tl-teal-tint text-tl-teal",
  pink: "bg-tl-pink-tint text-tl-pink",
  clay: "bg-tl-clay-tint text-tl-clay",
};

/** The top of a subject box: its picture, or its coloured icon. */
export function SubjectArt({ subject, showPicture }: { subject: LibrarySubject; showPicture: boolean }) {
  if (showPicture && subject.picture) {
    return (
      <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-tl-blue-tint">
        <Image
          src={subject.picture.url}
          alt=""
          fill
          sizes="(min-width: 1280px) 340px, (min-width: 640px) 45vw, 90vw"
          className="object-cover object-top"
        />
      </div>
    );
  }
  const Icon = ICONS[subject.icon];
  return (
    <div className={cn("grid aspect-16/6 place-items-center rounded-2xl sm:aspect-16/10", COLOURS[subject.colour])}>
      <Icon aria-hidden="true" className="size-14" strokeWidth={1.8} />
    </div>
  );
}

/** The light blue class tags, e.g. "Primary 1 – 5", "JSS 1 – 3". */
export function ClassTags({ classes, large = false, className }: { classes: LibrarySubject["classes"]; large?: boolean; className?: string }) {
  const tags = classRanges(classes);
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Classes" className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) => (
        <li
          key={tag}
          className={cn(
            "rounded-full bg-tl-blue-tint font-extrabold text-tl-blue-dark",
            large ? "px-4 py-1.5 text-base" : "px-3 py-1 text-sm",
          )}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
