import Link from "next/link";
import type { Payload } from "payload";
import { topicStyle, SDG_ICONS } from "@/components/pages/sdg/sdg-goals";
import { adminPath } from "@/lib/cms/routes";

/**
 * Categories → a subject with the Topics layout: its topics in order, each
 * opening its own edit page, and a button to add one. A plain list (not a
 * join table) so it works the same for 17 goals or 3 topics.
 */
type Props = { payload: Payload; data?: { id?: unknown; series?: { layout?: unknown; useSdgColours?: unknown } | null } };

export async function SubjectTopicsField({ payload, data }: Props) {
  const subjectId = typeof data?.id === "number" ? data.id : null;
  if (!subjectId || data?.series?.layout !== "goals") return null;
  const useSdgColours = data.series.useSdgColours === true;
  const { docs } = await payload.find({
    collection: "sdg-goals",
    where: { subject: { equals: subjectId } },
    sort: "number",
    limit: 200,
    pagination: false,
    depth: 0,
  });

  return (
    <section className="subject-topics" aria-labelledby="subject-topics-heading">
      <div className="subject-topics__head">
        <h3 id="subject-topics-heading">Topics</h3>
        <Link className="btn btn--style-secondary btn--size-small" href={adminPath(`/collections/sdg-goals/create`)}>
          Add a topic
        </Link>
      </div>
      <p className="field-description">
        Click a topic to add its videos, activities, quizzes and more. “Coming soon” goes away by itself once it has a
        video, an activity or a quiz. A new topic needs this subject chosen under “Subject”.
      </p>
      {docs.length === 0 ? (
        <p>No topics yet.</p>
      ) : (
        <ol className="subject-topics__list">
          {docs.map((doc) => {
            const style = topicStyle(doc.number, doc, useSdgColours);
            const live = (doc.videos?.length ?? 0) + (doc.activities?.length ?? 0) + (doc.questions?.length ?? 0) > 0;
            return (
              <li key={doc.id}>
                <Link href={adminPath(`/collections/sdg-goals/${doc.id}`)}>
                  <span
                    className="subject-topics__square"
                    style={{ background: style?.colour, color: style?.darkText ? "#1f2b24" : "#fff" }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
                      dangerouslySetInnerHTML={{ __html: SDG_ICONS[style?.icon ?? "book"] ?? "" }} />
                  </span>
                  <span className="subject-topics__name">
                    {doc.number}. {doc.name}
                  </span>
                  <span className={live ? "subject-topics__live" : "subject-topics__soon"}>{live ? "Live" : "Coming soon"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
