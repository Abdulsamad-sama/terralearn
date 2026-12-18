import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getSchoolsContent, mapSchoolsGlobal } from "@/lib/repositories/schools.repository";
import { DEFAULT_PICTURES, DEFAULT_SCHOOLS } from "@/components/pages/schools/schools-content";
import { editorValueFromText, plainText } from "@/components/pages/site-wide/styled-text-data";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type SchoolsDoc = Parameters<typeof mapSchoolsGlobal>[0];
const w = editorValueFromText;

const audience = (over: Record<string, unknown> = {}) => ({
  show: true,
  label: " For Schools ",
  heading: w("Heading"),
  headingStyle: { font: "lora" },
  intro: w("One\nTwo"),
  points: [{ icon: "flask", colour: "orange", title: " Point ", text: w("Text") }, { icon: "nope", colour: "pink", title: "P2", text: w("x") }],
  extraHeading: null,
  extraText: null,
  showPicture: true,
  picture: null,
  buttonLabel: "Go",
  buttonUrl: "",
  ...over,
});

const saved = (): SchoolsDoc =>
  ({
    id: 1,
    updatedAt: "2026-12-18T00:00:00.000Z",
    hero: { title: w("New title"), titleStyle: {}, lead: null, text: w("Intro"), primaryLabel: "Demo", primaryUrl: "/contact", secondaryLabel: "", secondaryUrl: "" },
    schools: audience(),
    organisations: audience({
      showPicture: false,
      picture: { id: 3, url: "https://www.terralearn.org/api/media/file/a.png", width: 10, height: 10, altText: "A" },
    }),
    closer: { show: true, heading: w(""), headingStyle: {}, text: null, buttonLabel: "Meet", buttonUrl: "/contact", showPicture: true, picture: null },
    seo: { metaTitle: "", metaDescription: "" },
  }) as unknown as SchoolsDoc;

describe("schools repository", () => {
  beforeEach(() => vi.mocked(getPayload).mockReset());

  it("shows the approved page until the screen is first saved", () => {
    expect(mapSchoolsGlobal({ id: 1 } as SchoolsDoc)).toBe(DEFAULT_SCHOOLS);
  });

  it("maps what is saved, with safe fallbacks", () => {
    const result = mapSchoolsGlobal(saved());
    expect(plainText(result.hero.title)).toBe("New title");
    expect(result.hero.lead).toEqual([]);
    expect(result.hero.secondaryButton).toBeNull();
    expect(result.schools.label).toBe("For Schools");
    expect(result.schools.headingStyle.font).toBe("lora");
    expect(result.schools.intro).toHaveLength(2);
    expect(result.schools.points[0]).toMatchObject({ icon: "flask", colour: "orange", title: "Point" });
    expect(result.schools.points[1]).toMatchObject({ icon: "star", colour: "blue" });
    expect(result.schools.picture).toBe(DEFAULT_PICTURES.schools);
    expect(result.schools.button).toBeNull();
    expect(result.organisations.picture).toBeNull();
    expect(result.closer.heading).toBe(DEFAULT_SCHOOLS.closer.heading);
    expect(result.seo).toEqual(DEFAULT_SCHOOLS.seo);
  });

  it("uses an uploaded picture through a same-site path", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://www.terralearn.org");
    const doc = saved();
    const shown = mapSchoolsGlobal({ ...doc, organisations: { ...doc.organisations, showPicture: true } });
    expect(shown.organisations.picture?.src).toBe("/api/media/file/a.png");
    vi.unstubAllEnvs();
  });

  it("throws ContentUnavailableError when the CMS cannot be read", async () => {
    vi.mocked(getPayload).mockResolvedValue({ findGlobal: vi.fn().mockRejectedValue(new Error("db down")) } as never);
    await expect(getSchoolsContent()).rejects.toThrow(ContentUnavailableError);
  });
});
