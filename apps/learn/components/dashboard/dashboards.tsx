import Link from "next/link";
import type { OrganisationOverview, ParentChild } from "@terralearn/lms";
import { ACCOUNT_TYPE_COPY, SUBJECT_TILE } from "@/lib/brand";
import { PlusIcon } from "../icons";
import { DashboardHero, DashSection, LessonsComingSoon, PrepTips, Stats } from "./dashboard-parts";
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
  const interests = Array.from(new Set(items.flatMap((c) => c.interests)));
  return (
    <>
      <DashboardHero title={`Welcome, ${firstName(name)}!`} cast={ACCOUNT_TYPE_COPY.parent.cast}
        text={first ? `Here’s where ${items.length > 1 ? "your children are" : `${firstName(first.displayName)} is`} on TerraLearn.` : "Add your child to get started."}
        sections={[{ id: "children", label: "Your children" }, { id: "subjects", label: "Subjects" }, { id: "path", label: "Learning path" }, { id: "home", label: "Learning at home" }]} />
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
      <DashSection id="subjects" title="Subjects" text="Lessons will lean towards these. You can change them any time.">
        {interests.length ? (
          <div className="pick">
            {interests.map((i) => (
              <span className="subject" key={i}>
                {SUBJECT_TILE[i] ? <span className={`dot ${SUBJECT_TILE[i].className}`} aria-hidden="true">{SUBJECT_TILE[i].letter}</span> : null}
                {i}
              </span>
            ))}
          </div>
        ) : <p className="small">No subjects picked yet.</p>}
        <p className="mt"><Link href="/welcome?step=interests">Change subjects</Link></p>
      </DashSection>
      <DashSection id="path" title={first ? `Learning path · ${firstName(first.displayName)}` : "Learning path"}
        text={first?.classLevel ? `Lessons follow the Nigerian curriculum for ${first.classLevel}.` : undefined}>
        <LessonsComingSoon who={first ? `${firstName(first.displayName)}’s path` : "your child’s path"} />
      </DashSection>
      <DashSection id="home" title="Learning at home" text="A few simple steps to get the most from each lesson.">
        <PrepTips columns={[
          { title: "Before", tips: ["Watch the short story together.", "Gather a few things from around the house."] },
          { title: "During", tips: ["Let your child try first, then help.", "Ask “what do you think will happen?”"] },
          { title: "After", tips: ["Talk about what surprised them.", "Take a photo of what they built."] },
        ]} />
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
        sections={[
          { id: "groups", label: isOrg ? "Centres" : "Classes" },
          ...(isAdmin ? [{ id: "numbers", label: isOrg ? "Reach" : "Numbers" }] : []),
          { id: "path", label: "Learning path" },
          { id: "prepare", label: "How to prepare" },
        ]} />
      <DashSection id="groups" title={isOrg ? "Your learning centres" : "Your classes"} text={`Each ${group} gets its own learning path and progress.`}>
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
        {isAdmin ? (
          <div className="importcta">
            <div>
              <b>Add {isOrg ? "learners" : "a whole class or the whole school"} at once</b>
              <p>Upload a spreadsheet instead of adding {people} one by one.</p>
            </div>
            <Link className="btn pri" href="/welcome?step=upload">Upload a spreadsheet</Link>
          </div>
        ) : null}
      </DashSection>
      {isAdmin ? <DashSection id="numbers" title={isOrg ? "Reach so far" : "Your school in numbers"}>
        <Stats items={[
          { value: overview.learnerCount.toLocaleString(), label: isOrg ? "Learners" : "Students" },
          { value: String(overview.classes.length), label: isOrg ? "Centres" : "Classes" },
          { value: String(overview.teacherCount), label: isOrg ? "Facilitators" : "Teachers" },
          ...(isOrg ? [{ value: String(overview.states.length), label: overview.states.length === 1 ? "State" : "States" }] : []),
        ]} />
        {!isOrg ? <p className="mt"><Link href="/welcome?step=invite">Invite teachers</Link></p> : null}
      </DashSection> : null}
      <DashSection id="path" title="Learning path">
        <LessonsComingSoon who={`each ${group}’s path`} />
      </DashSection>
      <DashSection id="prepare" title="How to prepare" text="A few simple steps to get the most from each lesson.">
        <PrepTips columns={[
          { title: "Before", tips: ["Watch the lesson story yourself first.", "Gather the simple materials listed."] },
          { title: "During", tips: ["Let learners try before you explain.", "Work in small groups."] },
          { title: "After", tips: ["Share what each group found.", "Note who needs a second try."] },
        ]} />
      </DashSection>
    </>
  );
}

export function TeacherWithoutSchool({ name, classes }: { name: string; classes: { id: string; name: string; learnerCount: number }[] }) {
  return (
    <>
      <DashboardHero title={`Welcome, ${firstName(name)}!`} cast={ACCOUNT_TYPE_COPY.school.cast}
        text="You’re teaching on your own for now." sections={[{ id: "classes", label: "Your classes" }, { id: "join", label: "Join a school" }]} />
      <DashSection id="classes" title="Your classes">
        {classes.length ? (
          <div className="pick">{classes.map((c) => <div className="childcard" key={c.id}><b>{c.name}</b><small>{count(c.learnerCount, "learner", "learners")}</small></div>)}</div>
        ) : <p className="small">No classes yet.</p>}
      </DashSection>
      <DashSection id="join" title="Join your school" text="If your school uses TerraLearn, enter the invite code they sent you.">
        <JoinSchoolForm />
      </DashSection>
    </>
  );
}

export function LearnerHome({ name }: { name: string }) {
  return (
    <>
      <DashboardHero title={`Hi, ${firstName(name)}!`} cast={["ayo", "taiwo", "keny"]} text="Ready for today’s adventure?" sections={[]} />
      <DashSection id="lessons" title="Your lessons">
        <LessonsComingSoon who="your lessons" />
      </DashSection>
    </>
  );
}
