import { describe, expect, it, vi } from "vitest";

vi.mock("@terralearn/db", () => ({ prisma: {} }));

import { normalizeHeader, parseImportCsv } from "../bulk-import";
import { cleanOrganisationDetails } from "../organisation-details";
import { NIGERIAN_STATES } from "../signup-options";

describe("spreadsheet column names", () => {
  it("normalises the way people write headers", () => {
    expect(normalizeHeader(" First Name ")).toBe("first_name");
    expect(normalizeHeader("Password (optional)")).toBe("password");
    expect(normalizeHeader("last-name")).toBe("last_name");
  });

  it("accepts common alternatives such as Surname and Centre", () => {
    const { rows, headerErrors } = parseImportCsv("First name,Surname,Centre\nAda,Obi,Kano centre\n");
    expect(headerErrors).toEqual([]);
    expect(rows).toEqual([{ rowIndex: 1, firstName: "Ada", lastName: "Obi", className: "Kano centre" }]);
  });

  it("still reports a missing class column", () => {
    const { headerErrors } = parseImportCsv("first_name,last_name\nAda,Obi\n");
    expect(headerErrors.map((e) => e.field)).toEqual(["class"]);
  });
});

describe("organisation details", () => {
  it("lists all 36 states and the FCT", () => {
    expect(NIGERIAN_STATES).toHaveLength(37);
    expect(NIGERIAN_STATES).toContain("FCT (Abuja)");
  });

  it("keeps only known states and goals and drops duplicates", () => {
    const cleaned = cleanOrganisationDetails({
      states: ["Kano", "Kano", "Atlantis"],
      goals: ["Girls in STEM", "Space travel"],
    });
    expect(cleaned.states).toEqual(["Kano"]);
    expect(cleaned.goals).toEqual(["Girls in STEM"]);
    expect(cleaned.levels).toBeUndefined();
  });

  it("rejects an unknown single choice", () => {
    expect(() => cleanOrganisationDetails({ orgKind: "Pirate ship" })).toThrow(/not a valid choice/);
  });
});
