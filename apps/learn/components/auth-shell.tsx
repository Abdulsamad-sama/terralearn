import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { WEBSITE_URL, type Mascot } from "@/lib/brand";

export function Logo() {
  return (
    <a href={WEBSITE_URL} aria-label="TerraLearn website">
      <Image className="logo" src="/terralearn-logo.png" alt="TerraLearn" width={520} height={121} priority />
    </a>
  );
}

function Backdrop({ cast }: { cast: readonly Mascot[] }) {
  const half = Math.ceil(cast.length / 2);
  const side = (people: readonly Mascot[]) =>
    people.map((m) => (
      // Decorative and already small (webp); next/image would need fixed sizes.
      // eslint-disable-next-line @next/next/no-img-element
      <img key={m} className={m} src={`/mascots/${m}.webp`} alt="" />
    ));
  return (
    <div className="bg" aria-hidden="true">
      <div className="bl">{side(cast.slice(0, half))}</div>
      <div className="br">{side(cast.slice(half))}</div>
    </div>
  );
}

/** White page with the logo bar, characters faint at the edges and the form in the centre. */
export function AuthShell({
  children,
  cast,
  aside,
  wide = false,
}: {
  children: ReactNode;
  cast: readonly Mascot[];
  aside?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="pg">
      <header className="hd">
        <Logo />
        {aside}
      </header>
      <Backdrop cast={cast} />
      <main className={wide ? "center wide" : "center"}>{children}</main>
      <p className="foot">
        <span>© TerraLearn</span>
        <a href={`${WEBSITE_URL}/privacy`}>Privacy Policy</a>
        <a href={`${WEBSITE_URL}/terms`}>Terms</a>
        <a href={`${WEBSITE_URL}/faqs`}>Help</a>
      </p>
    </div>
  );
}

export function ToLogIn() {
  return (
    <p>
      Already have an account? <Link href="/log-in">Log in</Link>
    </p>
  );
}

export function ToSignUp() {
  return (
    <p>
      New to TerraLearn? <Link href="/sign-up">Sign up</Link>
    </p>
  );
}

/** A title with the homepage's leaf standing in for its first "o". */
export function LeafTitle({ text }: { text: string }) {
  const i = text.indexOf("o");
  if (i === -1) return <h1 className="title">{text}</h1>;
  return (
    <h1 className="title" aria-label={text}>
      <span aria-hidden="true">
        {text.slice(0, i)}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/leaf-mark.webp" alt="" />
        {text.slice(i + 1)}
      </span>
    </h1>
  );
}
