import Link from "next/link";
import type { OrganisationOverview, ParentChild } from "@terralearn/lms";
import { ACCOUNT_TYPE_COPY } from "@/lib/brand";
import { PlusIcon } from "../icons";
import { AddLearners } from "./add-learners";
import { DashboardHero, DashSection, Stats, WatchCard } from "./dashboard-parts";
import { JoinSchoolForm } from "./join-school-form";

const TITLES = new Set(["mr", "mrs", "ms", "miss", "dr", "prof", "mallam", "alhaji", "alhaja", "chief"]);

/** "Funmi Ade" → "Funmi"; "Mr Adeyemi" stays "Mr Adeyemi". */
const firstName = (name: string) => {
  const words = name.trim().split(/\s+/);
  const first = words[0] ?? name;
  return TITLES.has(first.toLowerCase().replace(/\.$/, "")) && words[1] ? `${first} ${words[1]}` : first;
};

const count = (n: number, one: string, many: string) => `${n.toLocaleString()} ${n === 1 ? one : many}`;

export function ParentDashboard({ name, items }: { name: string; items: ParentChild[] }) {
  const first = items[0];
  return (
    <>
      <DashboardHero title={`Welcome, ${firstName(name)}!`} cast={ACCOUNT_TYPE_COPY.parent.cast}
        text={first ? `Here’s where ${items.length > 1 ? "your children are" : `${firstName(first.displayName)} is`} on TerraLearn.` : "Add your child to get started."}
        sections={[]} />
      <WatchCard />
      <DashSection id="children" title="Your children" text="Each child logs in at the Learners tab with their own code and password.">
        <div className="pick">
          {items.map((c) => (
            <div className="childcard" key={c.learnerProfileId}>
              <b>{c.displayName}</b>
              <small>{c.classLevel ?? "Class not set"}</small>
              <small className="codeline">Learner code <strong>{c.learnerCode}</strong></small>
            </div>
          ))}
          <Link className="addb" href="/welcome"><PlusIcon /> Add a child</Link>
        </div>
      </DashSection>
    </>
  );
}

export function OrganisationDashboard({ name, overview, isAdmin }: { name: string; overview: OrganisationOverview; isAdmin: boolean }) {
  const isOrg = overview.type === "NGO";
  const group = isOrg ? "centre" : "class";
  const people = isOrg ? "learners" : "students";
  return (
    <>
      <DashboardHero title={`Welcome, ${firstName(name)}!`} cast={ACCOUNT_TYPE_COPY[isOrg ? "org" : "school"].cast}
        text={isAdmin
          ? `${overview.name} · ${count(overview.learnerCount, people.slice(0, -1), people)} in ${count(overview.classes.length, group, isOrg ? "centres" : "classes")}.`
          : `You teach at ${overview.name}.`}
        sections={[]} />
      <WatchCard />
      <DashSection id="groups" title={isOrg ? "Your learning centres" : "Your classes"}>
        {overview.classes.length ? (
          <div className="pick">
            {overview.classes.map((c) => (
              <div className="childcard" key={c.id}><b>{c.name}</b><small>{count(c.learnerCount, people.slice(0, -1), people)}</small></div>
            ))}
          </div>
        ) : (
          <p className="small">
            {isAdmin
              ? `No ${isOrg ? "centres" : "classes"} yet. They’re created from your spreadsheet.`
              : "Classes you teach will appear here."}
          </p>
        )}
        <AddLearners classes={overview.classes} canUpload={isAdmin} />
      </DashSection>
      {isAdmin ? <DashSection id="numbers" title={isOrg ? "Reach so far" : "Your school in numbers"}>
        <Stats items={[
          { value: overview.learnerCount.toLocaleString(), label: isOrg ? "Learners" : "Students" },
          { value: String(overview.classes.length), label: isOrg ? "Centres" : "Classes" },
          { value: String(overview.teacherCount), label: isOrg ? "Facilitators" : "Teachers" },
          ...(isOrg ? [{ value: String(overview.states.length), label: overview.states.length === 1 ? "State" : "States" }] : []),
        ]} />
        {!isOrg ? <p className="mt"><Link className="btn sec" href="/welcome?step=invite">Add teachers</Link></p> : null}
      </DashSection> : null}
    </>
  );
}

export function TeacherWithoutSchool({ name, classes }: { name: string; classes: { id: string; name: string; learnerCount: number }[] }) {
  return (
    <>
      <DashboardHero title={`Welcome, ${firstName(name)}!`} cast={ACCOUNT_TYPE_COPY.school.cast}
        text="You’re teaching on your own for now." sections={[]} />
      <WatchCard />
      <DashSection id="classes" title="Your classes">
        {classes.length ? (
          <div className="pick">{classes.map((c) => <div className="childcard" key={c.id}><b>{c.name}</b><small>{count(c.learnerCount, "learner", "learners")}</small></div>)}</div>
        ) : <p className="small">No classes yet.</p>}
        <AddLearners classes={classes} canUpload={false} />
      </DashSection>
      <DashSection id="join" title="Join your school" text="If your school uses TerraLearn, enter the invite code they sent you.">
        <JoinSchoolForm />
      </DashSection>
    </>
  );
}

/** Backup: the first learner home (hero and one card), replaced by components/learner/learner-home-page.tsx. */
export function LearnerHome({ name }: { name: string }) {
  return (
    <>
      <DashboardHero title={`Hi, ${firstName(name)}!`} cast={["ayo", "taiwo", "keny"]} text="Ready for today’s adventure?" sections={[]} />
      <WatchCard />
    </>
  );
}
