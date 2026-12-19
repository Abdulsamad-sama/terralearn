import Link from "next/link";

/** Switches between the grown-up and learner log-in pages. */
export function LogInTabs({ current }: { current: "adult" | "learner" }) {
  return (
    <nav className="tabs" aria-label="Who is logging in?">
      <Link href="/log-in" aria-current={current === "adult" ? "page" : undefined}>
        Parents &amp; educators
      </Link>
      <Link href="/log-in/learner" aria-current={current === "learner" ? "page" : undefined}>
        Learners
      </Link>
    </nav>
  );
}
