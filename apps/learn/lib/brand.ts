import type { AccountType } from "@terralearn/lms/options";

/** The illustrated characters, as cut-outs with no background. */
export const MASCOTS = ["ayo", "damy", "keny", "nini", "taiwo"] as const;
export type Mascot = (typeof MASCOTS)[number];

/** The website, for links such as Terms and Privacy Policy. */
export const WEBSITE_URL = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? "https://www.terralearn.org").replace(/\/$/, "");

export const ACCOUNT_TYPE_COPY: Record<
  AccountType,
  { title: string; description: string; cast: Mascot[] }
> = {
  parent: {
    title: "Parent or Guardian",
    description: "Create a learning account for your children.",
    cast: ["damy", "ayo", "taiwo"],
  },
  school: {
    title: "School or Teacher",
    description: "Bring TerraLearn into your classroom or school.",
    cast: ["keny", "nini", "taiwo"],
  },
  org: {
    title: "Organisation",
    description: "Use TerraLearn to support your educational programmes.",
    cast: ["taiwo", "damy", "keny", "ayo"],
  },
};

/** Letter tiles for the subjects (STEAM plus Nature), in the website's colours. */
export const SUBJECT_TILE: Record<string, { letter: string; className: string }> = {
  Science: { letter: "S", className: "c-sea" },
  Technology: { letter: "T", className: "c-blue" },
  Engineering: { letter: "E", className: "c-rust" },
  Arts: { letter: "A", className: "c-orange" },
  Maths: { letter: "M", className: "c-clay" },
  Nature: { letter: "N", className: "c-ok" },
};
