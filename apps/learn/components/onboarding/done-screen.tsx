import Link from "next/link";
import type { Mascot } from "@/lib/brand";

const STEAM = [
  ["S", "c-sea"],
  ["T", "c-blue"],
  ["E", "c-rust"],
  ["A", "c-orange"],
  ["M", "c-clay"],
] as const;

/** The celebration at the end of onboarding. */
export function DoneScreen({ cast, message }: { cast: readonly Mascot[]; message: string }) {
  return (
    <main className="done">
      <div>
        <div className="who" aria-hidden="true">
          {cast.map((m) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={m} className={m} src={`/mascots/${m}.webp`} alt="" />
          ))}
        </div>
        <div className="steam" aria-hidden="true">
          {STEAM.map(([l, c]) => <span key={l} className={c}>{l}</span>)}
        </div>
        <h1>You’re all set!</h1>
        <p>{message}</p>
        <Link className="btn org" href="/dashboard">Go to my dashboard</Link>
      </div>
    </main>
  );
}
