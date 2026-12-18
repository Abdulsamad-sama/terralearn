import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SchoolsPage } from "@/components/pages/schools/schools-page";
import { DEFAULT_SCHOOLS, type SchoolsContent } from "@/components/pages/schools/schools-content";
import { StyledLine } from "@/components/pages/site-wide/styled-text";
import { editorValueFromText, plainText, toStyledText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE, styledText, toTextStyle } from "@/components/pages/site-wide/text-style";

const html = (content: SchoolsContent = DEFAULT_SCHOOLS) => renderToStaticMarkup(<SchoolsPage content={content} />);

describe("Schools & Organisations page", () => {
  it("shows the approved wording, both audiences and the closing", () => {
    const page = html();
    expect(page).toContain("Bring meaningful learning to more children.");
    expect(page).toContain('id="for-schools"');
    expect(page).toContain('id="for-organisations"');
    expect(page).toContain("Curriculum-based content");
    expect(page).toContain("Bring TerraLearn to Your Organisation");
    expect(page).toContain("Scalable educational resources");
    expect(page).toContain("Designed with educators in mind");
    expect(page).toContain("Request a Meeting");
    expect(page).toContain('href="/partners#for-organisations"');
    expect(page.match(/<h1/g)).toHaveLength(1);
  });

  it("makes For Schools / For Organisations the big titles, with the subtitle under them", () => {
    const page = html();
    expect(page).toMatch(/<h2 id="for-schools-title" class="text-tl-feature[^"]*">For Schools<\/h2>/);
    expect(page).toMatch(/<h2 id="for-organisations-title" class="text-tl-feature[^"]*">For Organisations<\/h2>/);
    expect(page).toContain("Bring learning to life in your classroom.");
    expect(page).toContain("Give your students the opportunity to explore, experiment and connect");
    expect(page).toContain("students-building-windmill.webp");
    expect(page).toContain("corps-member-with-children.webp");
  });

  it("ends with the light blue box and no picture", () => {
    const page = html();
    const closer = page.slice(page.indexOf('aria-labelledby="schools-closer-title"'));
    expect(closer).toContain("bg-tl-blue-tint");
    expect(closer).toContain("bg-tl-orange");
    expect(closer).not.toContain("<img");
  });

  it("hides switched-off sections", () => {
    const page = html({
      ...DEFAULT_SCHOOLS,
      organisations: { ...DEFAULT_SCHOOLS.organisations, show: false },
      closer: { ...DEFAULT_SCHOOLS.closer, show: false },
    });
    expect(page).not.toContain("For Organisations");
    expect(page).not.toContain("Request a Meeting");
  });
});

describe("word styles from the text editor", () => {
  const saved = {
    root: {
      children: [
        {
          type: "paragraph",
          children: [
            { type: "text", text: "Learn ", format: 0 },
            { type: "text", text: "beyond", format: 2 | 8, $: { colour: "clay", font: "caveat", size: "bigger" } },
            { type: "text", text: " it", format: 1, $: { colour: "hot-pink", font: "comic-sans" } },
          ],
        },
        { type: "paragraph", children: [] },
      ],
    },
  };

  it("keeps choices on the lists and drops anything else", () => {
    const text = toStyledText(saved);
    expect(text).toHaveLength(1);
    expect(text[0]?.[1]).toMatchObject({ italic: true, underline: true, colour: "clay", font: "caveat", size: "bigger" });
    expect(text[0]?.[2]).toMatchObject({ bold: true, colour: null, font: null });
    expect(plainText(text)).toBe("Learn beyond it");
  });

  it("draws italic, underline, colour, font and size", () => {
    const out = renderToStaticMarkup(<StyledLine text={toStyledText(saved)} />);
    expect(out).toContain('<span class="text-tl-clay font-caveat tl-word-bigger tl-underline"><em>beyond</em></span>');
    expect(out).toContain("<strong> it</strong>");
  });

  it("round-trips plain text through the editor format", () => {
    expect(plainText(toStyledText(editorValueFromText("One\nTwo")))).toBe("One Two");
  });
});

describe("whole-heading style choices", () => {
  it("adds font, size, weight, alignment, italic and underline classes", () => {
    const style = toTextStyle({ font: "fredoka", size: "xxl", weight: "medium", colour: "navy", align: "left", italic: true, underline: true });
    expect(styledText("text-tl-feature", "text-tl-blue-text", style)).toBe(
      "text-tl-feature text-tl-blue-dark tl-font-fredoka tl-size-xxl tl-weight-500 tl-align-left italic tl-underline",
    );
  });

  it("falls back to the design for unknown values", () => {
    expect(toTextStyle({ font: "wingdings", size: 7, italic: "yes" })).toEqual(DESIGN_STYLE);
  });
});
