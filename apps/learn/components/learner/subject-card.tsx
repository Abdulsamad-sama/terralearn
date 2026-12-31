import Link from "next/link";
import type { FeedSubject } from "@/lib/learner/feed";
import { Icon } from "./learner-icons";

const CLASS_NAMES: Record<string, string> = {
  P1: "Primary 1", P2: "Primary 2", P3: "Primary 3", P4: "Primary 4", P5: "Primary 5", JSS1: "JSS 1", JSS2: "JSS 2", JSS3: "JSS 3",
};

/** "Primary 1–5", "JSS 1–3": the class tags, grouped as on the website. */
export function classTags(classes: readonly string[]): string[] {
  const groups: string[] = [];
  for (const [prefix, label] of [["P", "Primary"], ["JSS", "JSS"]] as const) {
    const nums = classes.filter((c) => c.startsWith(prefix) && /\d$/.test(c) && (prefix === "JSS" || !c.startsWith("JSS"))).map((c) => Number(c.slice(prefix.length))).sort((a, b) => a - b);
    if (nums.length === 0) continue;
    const contiguous = nums.every((n, i) => i === 0 || n === (nums[i - 1] ?? n) + 1);
    groups.push(contiguous && nums.length > 1 ? `${label} ${nums[0]}–${nums.at(-1)}` : nums.map((n) => CLASS_NAMES[`${prefix}${n}`] ?? `${label} ${n}`).join(", "));
  }
  return groups;
}

/** A subject box like the website's Learning Library. Subjects with no stories yet say "Coming soon". */
export function SubjectCard({ subject }: { subject: FeedSubject }) {
  const live = subject.episodeCount > 0;
  const body = (
    <>
      {live ? null : <span className="lsoon">Coming soon</span>}
      <span className={`lart c-${subject.colour}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {subject.picture ? <img src={subject.picture.url} alt="" loading="lazy" /> : <Icon name={subject.icon} />}
      </span>
      <span className="lsubj-b">
        <h3>{subject.name}</h3>
        <span className="lsubj-d">{subject.description}</span>
        {live ? <span className="lcount">{subject.episodeCount} {subject.episodeCount === 1 ? "story" : "stories"}</span> : null}
        <span className="ltags">{classTags(subject.classes).map((t) => <span key={t}>{t}</span>)}</span>
      </span>
    </>
  );
  return live ? (
    <Link className="lsubj" href={`/library/${subject.slug}`}>{body}</Link>
  ) : (
    <div className="lsubj">{body}</div>
  );
}
