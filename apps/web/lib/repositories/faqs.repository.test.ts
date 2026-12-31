import { describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getFaqsContent, mapFaqsGlobal } from "@/lib/repositories/faqs.repository";
import { DEFAULT_FAQS } from "@/components/pages/faqs/faqs-content";
import { editorValueFromStyled, editorValueFromText, plainText } from "@/components/pages/site-wide/styled-text-data";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type FaqsDoc = Parameters<typeof mapFaqsGlobal>[0];
const w = editorValueFromText;

const group = (over: Record<string, unknown> = {}) => ({
  show: true,
  title: " Parents ",
  titleStyle: { colour: "rust" },
  questions: [
    { question: " Can my child use it? ", answer: w("Yes.") },
    { question: "   ", answer: w("No question, so left out") },
    { question: "No answer, so left out", answer: w("") },
  ],
  ...over,
});

const saved = (): FaqsDoc =>
  ({
    id: 1,
    updatedAt: "2026-12-18T00:00:00.000Z",
    hero: { title: w(""), titleStyle: {}, intro: w("Intro") },
    general: group({ show: false }),
    parents: group(),
    schools: group({ title: "" }),
    gettingStarted: group({ questions: [] }),
    closer: { show: true, heading: w("Questions?"), headingStyle: {}, text: null, buttonLabel: "", buttonUrl: "" },
    seo: { metaTitle: "", metaDescription: "Custom" },
  }) as unknown as FaqsDoc;

describe("FAQs page content", () => {
  it("shows the approved wording until the screen is first saved", () => {
    expect(mapFaqsGlobal({ id: 1 } as unknown as FaqsDoc)).toBe(DEFAULT_FAQS);
  });

  it("keeps the draft's 20 questions in four groups, with its links", () => {
    const counts = Object.values(DEFAULT_FAQS.groups).map((g) => g.questions.length);
    expect(counts).toEqual([5, 4, 5, 6]);
    const links = Object.values(DEFAULT_FAQS.groups)
      .flatMap((g) => g.questions)
      .flatMap((q) => q.answer.flat())
      .flatMap((run) => (run.kind === "text" && run.href ? [run.href] : []));
    expect(links).toEqual(expect.arrayContaining(["/about", "/privacy", "/pricing", "/book-a-demo", "https://doi.org/10.3102/0034654315627366"]));
  });

  it("maps saved groups, drops empty questions and falls back where needed", () => {
    const content = mapFaqsGlobal(saved());
    expect(plainText(content.hero.title)).toBe("Frequently Asked Questions");
    expect(content.groups.general.show).toBe(false);
    expect(content.groups.parents.title).toBe("Parents");
    expect(content.groups.parents.titleStyle.colour).toBe("rust");
    expect(content.groups.parents.questions).toHaveLength(1);
    expect(content.groups.parents.questions[0]?.question).toBe("Can my child use it?");
    expect(content.groups.schools.title).toBe("Schools & Organisations");
    expect(content.groups.gettingStarted.questions).toEqual([]);
    expect(content.closer.button).toEqual(DEFAULT_FAQS.closer.button);
    expect(content.seo).toEqual({ metaTitle: "FAQs", metaDescription: "Custom" });
  });

  it("round-trips linked answers through the editor format", () => {
    const answer = DEFAULT_FAQS.groups.parents.questions[3]?.answer ?? [];
    const content = mapFaqsGlobal({ ...saved(), parents: group({ questions: [{ question: "Q", answer: editorValueFromStyled(answer) }] }) } as unknown as FaqsDoc);
    expect(content.groups.parents.questions[0]?.answer).toEqual(answer);
  });

  it("throws ContentUnavailableError when the CMS cannot be read", async () => {
    vi.mocked(getPayload).mockRejectedValueOnce(new Error("db down"));
    await expect(getFaqsContent()).rejects.toBeInstanceOf(ContentUnavailableError);
  });
});
