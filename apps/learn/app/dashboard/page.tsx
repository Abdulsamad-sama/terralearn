import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOrganisationOverview, listOwnClassesWithCounts, listParentChildren } from "@terralearn/lms";
import { AppHeader } from "@/components/dashboard/dashboard-parts";
import { LearnerHomePage } from "@/components/learner/learner-home-page";
import {
  OrganisationDashboard,
  ParentDashboard,
  TeacherWithoutSchool,
} from "@/components/dashboard/dashboards";
import { requireAccount } from "@/lib/account";
import { loadLearnerPage } from "@/lib/learner/load";

export const metadata: Metadata = { title: "Dashboard" };

async function Dashboard() {
  const account = await requireAccount();
  const { actor, name } = account;

  let body;
  switch (actor.role) {
    case "UNASSIGNED":
      redirect("/sign-up");
    case "PARENT":
      body = <ParentDashboard name={name} items={await listParentChildren(actor)} />;
      break;
    case "LEARNER":
      // The child's own Home (Learning Library, progress, picture). The old
      // one is kept as LearnerHome in components/dashboard/dashboards.tsx.
      return <LearnerHomePage page={await loadLearnerPage()} />;
    default: {
      const overview = await getOrganisationOverview(actor);
      body = overview ? (
        <OrganisationDashboard name={name} overview={overview} isAdmin={actor.role === "SCHOOL_ADMIN" || actor.role === "PLATFORM_ADMIN"} />
      ) : (
        <TeacherWithoutSchool name={name} classes={await listOwnClassesWithCounts(actor)} />
      );
    }
  }

  return (
    <div className="app">
      <AppHeader name={name} />
      <main className="wrap">{body}</main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}
