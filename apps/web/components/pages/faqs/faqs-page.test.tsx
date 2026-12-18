import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FaqsPage } from "@/components/pages/faqs/faqs-page";
import { DEFAULT_FAQS, type FaqsContent } from "@/components/pages/faqs/faqs-content";
import { safeHref, toStyledText } from "@/components/pages/site-wide/styled-text-data";

const html = (content: FaqsContent = DEFAULT_FAQS) => renderToStaticMarkup(<FaqsPage content={content} />);

describe("FAQs page", () => {
  it("shows the title, topic links, all four groups and the closing box", () => {
    const page = html();
    expect(page).toContain("Frequently Asked Questions");
    expect(page.match(/<h1/g)).toHaveLength(1);
    for (const id of ["general", "for-parents", "schools-organisations", "getting-started"]) {
      expect(page).toContain(`id="${id}"`);
      expect(page).toContain(`href="#${id}"`);
    }
    expect(page.match(/<details/g)).toHaveLength(20);
    expect(page.match(/<details[^>]* open=""/g)).toHaveLength(1);
    expect(page).toContain("Still have questions?");
    expect(page).toContain('href="/contact"');
    expect(page).toContain("bg-tl-orange");
  });

  it("uses Cabinet Grotesk (text-tl-hero / text-tl-section) for the headings", () => {
    const page = html();
    expect(page).toMatch(/<h1 id="faqs-title" class="text-tl-hero/);
    expect(page).toMatch(/<h2 id="general-title" class="text-tl-section/);
  });

  it("links words in answers", () => {
    const page = html();
    expect(page).toContain('href="/privacy"');
    expect(page).toContain('href="/pricing"');
    expect(page).toContain('href="https://doi.org/10.3102/0034654315627366"');
  });

  it("hides groups that are switched off or empty, and the topic links with only one group", () => {
    const page = html({
      ...DEFAULT_FAQS,
      groups: {
        ...DEFAULT_FAQS.groups,
        parents: { ...DEFAULT_FAQS.groups.parents, show: false },
        schools: { ...DEFAULT_FAQS.groups.schools, questions: [] },
        gettingStarted: { ...DEFAULT_FAQS.groups.gettingStarted, show: false },
      },
      closer: { ...DEFAULT_FAQS.closer, show: false },
    });
    expect(page).not.toContain('id="for-parents"');
    expect(page).not.toContain('id="schools-organisations"');
    expect(page).not.toContain("Question topics");
    expect(page).not.toContain("Back to topics");
    expect(page).not.toContain("Still have questions?");
  });
});

describe("links typed in /admin", () => {
  it("keeps only safe addresses", () => {
    expect(safeHref("/privacy")).toBe("/privacy");
    expect(safeHref("#faqs")).toBe("#faqs");
    expect(safeHref("https://example.org/a")).toBe("https://example.org/a");
    expect(safeHref("mailto:hello@terralearn.org")).toBe("mailto:hello@terralearn.org");
    for (const bad of ["javascript:alert(1)", "http://example.org", "//evil.example", "/a b", "", "data:text/html,x"]) {
      expect(safeHref(bad)).toBeNull();
    }
  });

  it("reads link nodes and drops unsafe ones, keeping the words", () => {
    const saved = {
      root: {
        children: [
          {
            type: "paragraph",
            children: [
              { type: "link", fields: { linkType: "custom", url: "/pricing" }, children: [{ type: "text", text: "Pricing" }] },
              { type: "text", text: " and " },
              { type: "link", fields: { linkType: "custom", url: "javascript:alert(1)" }, children: [{ type: "text", text: "bad" }] },
            ],
          },
        ],
      },
    };
    const runs = toStyledText(saved)[0] ?? [];
    expect(runs.map((run) => (run.kind === "text" ? [run.text, run.href] : null))).toEqual([
      ["Pricing", "/pricing"],
      [" and ", null],
      ["bad", null],
    ]);
  });
});
