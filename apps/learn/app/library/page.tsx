import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryBrowser } from "@/components/learner/library-browser";
import { LearnerShell, LibraryUnavailable } from "@/components/learner/learner-shell";
import { loadLearnerPage } from "@/lib/learner/load";
import { classCode } from "@/lib/learner/view";

export const metadata: Metadata = { title: "Learning Library" };

async function Library() {
  const page = await loadLearnerPage();
  const level = page.activity.classLevel;
  return (
    <LearnerShell name={page.account.name} picture={page.picture}>
      <section className="lpagehd">
        <h1>Learning Library</h1>
        <p>{page.feed?.content.headings.libraryIntro ?? "Every subject on TerraLearn."}</p>
      </section>
      {page.feed ? <LibraryBrowser subjects={page.feed.subjects} classCode={classCode(level)} className={level} /> : <LibraryUnavailable />}
    </LearnerShell>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={null}>
      <Library />
    </Suspense>
  );
}
