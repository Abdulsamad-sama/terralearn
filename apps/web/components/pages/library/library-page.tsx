import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import { styledText } from "@/components/pages/site-wide/text-style";
import { LibraryBrowser } from "@/components/pages/library/library-browser";
import type { LibraryContent, LibrarySubject } from "@/components/pages/library/library-content";

/**
 * LEARNING LIBRARY (/explore), Dec 2026. One box per subject (after
 * getcircles.org/en/courses): subjects with episodes open their own page,
 * the rest say "Coming soon". Search and the Subject and Class filters sit
 * beside the boxes. The words come from /admin → Learning Library page;
 * the subjects are Categories.
 */
export function LibraryPage({ content, subjects }: { content: LibraryContent; subjects: LibrarySubject[] }) {
  const { hero } = content;
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <LibraryBrowser
        content={content}
        subjects={subjects}
        top={
          <>
            <h1 id="library-title" className={`mx-auto max-w-5xl ${styledText("text-tl-hero", "text-tl-ink", hero.titleStyle)}`}>
              <StyledLine text={hero.title} />
            </h1>
            {hero.intro.length > 0 ? (
              <div className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2 md:text-2xl md:leading-relaxed">
                <StyledParagraphs text={hero.intro} />
              </div>
            ) : null}
          </>
        }
      />
    </div>
  );
}
