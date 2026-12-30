/**
 * Choices offered during sign-up and onboarding. Plain data with no database
 * access, so both server code and browser components can import it
 * (via "@terralearn/lms/options").
 */

/** Bump when the wording of the consent checkbox changes. */
export const GUARDIAN_CONSENT_VERSION = "2026-12";

export const ACCOUNT_TYPES = ["parent", "school", "org"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

/** Nigerian class levels a parent can pick for a child. */
export const CLASS_LEVELS = [
  "Primary 1",
  "Primary 2",
  "Primary 3",
  "Primary 4",
  "Primary 5",
  "JSS 1",
  "JSS 2",
  "JSS 3",
] as const;
export type ClassLevel = (typeof CLASS_LEVELS)[number];

export const INTERESTS = [
  { value: "Science", description: "Plants, animals, space" },
  { value: "Technology", description: "Coding and computers" },
  { value: "Engineering", description: "Building and inventing" },
  { value: "Arts", description: "Drawing, music, stories" },
  { value: "Maths", description: "Numbers and puzzles" },
  { value: "Nature", description: "Earth and the environment" },
] as const;
export type Interest = (typeof INTERESTS)[number]["value"];

export const SCHOOL_ROLES = [
  { value: "admin", label: "Owner or administrator", description: "I set up TerraLearn for my school." },
  { value: "teacher", label: "Teacher", description: "My school has invited me to join." },
  { value: "independent", label: "Independent educator", description: "I teach on my own, for example as a tutor." },
] as const;
export type SchoolRole = (typeof SCHOOL_ROLES)[number]["value"];

export const SCHOOL_LEVELS = ["Nursery", "Primary", "Junior secondary", "Senior secondary"] as const;

export const SCHOOL_SIZES = ["Under 100", "100 to 300", "300 to 700", "Over 700"] as const;

export const ORG_KINDS = [
  "NGO or charity",
  "Foundation",
  "Company (CSR)",
  "Government agency",
  "Community group",
  "Other",
] as const;

export const ORG_GOALS = [
  "Build STEM skills",
  "Climate and the environment",
  "Girls in STEM",
  "After-school learning",
  "Teacher training",
  "Digital skills",
] as const;

export const ORG_REACH = ["Under 100", "100 to 500", "500 to 2,000", "Over 2,000"] as const;

/** All 36 states and the Federal Capital Territory, alphabetical. */
export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT (Abuja)",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const;

export const MAX_CHILDREN_AT_SIGN_UP = 6;
export const MAX_CHILDREN_PER_PARENT = 10;

/** Spreadsheet upload limits: rows per file, and rows saved per request. */
export const MAX_IMPORT_ROWS = 500;
export const MAX_CHUNK_SIZE = 25;
