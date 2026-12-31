import { cn } from "@/lib/cn";
import { SDG_ICONS } from "@/components/pages/sdg/sdg-goals";

/** The learning app, where children sign up and log in. */
export const LEARN_APP_URL = (process.env.NEXT_PUBLIC_LEARN_URL ?? "https://learn.terralearn.org").replace(/\/$/, "");

/** A goal's line icon. The drawings are TerraLearn's own, fixed in code. */
export function SdgIcon({ icon, className }: { icon: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      dangerouslySetInnerHTML={{ __html: SDG_ICONS[icon] ?? "" }}
    />
  );
}

/** The goal's square in its UN colour, with its number and icon. */
export function SdgSquare({
  goal,
  size = "tile",
  className,
}: {
  goal: { number: number; colour: string; darkText: boolean; icon: string };
  size?: "tile" | "large";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: goal.colour }}
      className={cn(
        "relative block aspect-square w-full rounded-3xl",
        goal.darkText ? "text-tl-ink" : "text-white",
        className,
      )}
    >
      <span className={cn("absolute top-2 left-3.5 font-display leading-none font-extrabold tracking-tight", size === "large" ? "text-6xl" : "text-3xl sm:text-5xl")}>
        {goal.number}
      </span>
      <SdgIcon icon={goal.icon} className="absolute right-3.5 bottom-3.5 size-2/5" />
    </span>
  );
}
