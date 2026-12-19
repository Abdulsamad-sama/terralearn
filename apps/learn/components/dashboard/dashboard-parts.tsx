import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "../auth-shell";
import type { Mascot } from "@/lib/brand";
import { SignOutButton } from "./sign-out-button";

export interface Section {
  id: string;
  label: string;
}

/** Top bar with the logo, the person's name and log out. */
export function AppHeader({ name }: { name: string }) {
  return (
    <header className="apphd">
      <Logo />
      <nav aria-label="Main">
        <Link href="/dashboard" className="on" aria-current="page">Home</Link>
      </nav>
      <div className="me">
        <span>{name}</span>
        <SignOutButton />
      </div>
    </header>
  );
}

/** Greeting with the characters, and the section shortcuts that stay on screen. */
export function DashboardHero({ title, text, cast, sections }: { title: string; text: string; cast: readonly Mascot[]; sections: readonly Section[] }) {
  return (
    <>
      <div className="dhero">
        <div>
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
        <div className="who" aria-hidden="true">
          {cast.map((m) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={m} className={m} src={`/mascots/${m}.webp`} alt="" />
          ))}
        </div>
      </div>
      <nav className="sub" aria-label="On this page">
        <div>
          {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </div>
      </nav>
    </>
  );
}

export function DashSection({ id, title, text, children }: { id: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section className="dsec" id={id} aria-labelledby={`${id}-h`}>
      <div className="sechd">
        <h2 id={`${id}-h`}>{title}</h2>
        {text ? <p>{text}</p> : null}
      </div>
      {children}
    </section>
  );
}

/** Shown where lessons will go until courses are added to the learning app. */
export function LessonsComingSoon({ who }: { who: string }) {
  return (
    <div className="empty">
      <b>Lessons are on their way</b>
      Once TerraLearn’s lessons are added, {who} will appear here, unit by unit, with hands-on challenges.
    </div>
  );
}

export function Stats({ items }: { items: readonly { value: string; label: string }[] }) {
  return (
    <div className="stats">
      {items.map((s) => (
        <div className="stat" key={s.label}><b>{s.value}</b><span>{s.label}</span></div>
      ))}
    </div>
  );
}

export function PrepTips({ columns }: { columns: readonly { title: string; tips: readonly string[] }[] }) {
  return (
    <div className="prep">
      {columns.map((c) => (
        <div key={c.title}>
          <h3>{c.title}</h3>
          <ul>{c.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
