import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "../auth-shell";
import { WEBSITE_URL, type Mascot } from "@/lib/brand";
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
        <Link href="/profile">Profile</Link>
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
      {sections.length ? <nav className="sub" aria-label="On this page">
        <div>
          {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </div>
      </nav> : null}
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

/** The free videos live on the main website. */
export function WatchCard() {
  return (
    <div className="watch">
      <div>
        <h2>SDG Stories</h2>
        <p>Free animated videos</p>
      </div>
      <a className="btn pri" href={`${WEBSITE_URL}/explore`}>Watch videos</a>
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
