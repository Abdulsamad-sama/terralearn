import { redirect } from "next/navigation";
import { Gutter } from "@payloadcms/ui";
import type { AdminViewServerProps } from "payload";
import { isSystemAdminRequest } from "@/components/payload/access/role-access";

const GUIDE_SECTIONS = [
  { id: "workflow-publishing", title: "Workflow and publishing", text: "Save work as a draft while it is being prepared. Publishing is controlled by the role's Publish permission; the seeded Editor role does not have it." },
  { id: "youtube-video", title: "Adding a YouTube video", text: "Create a Video, paste a supported YouTube URL, check the title and category, then save. TerraLearn stores the thumbnail in its media storage and embeds playback only after a visitor chooses to play." },
  { id: "categories", title: "Categories", text: "Create and publish a category, then assign videos through each video's Categories field. Video sort order controls its position within category pages." },
  { id: "events-announcements", title: "Events, campaigns, courses and announcements", text: "Manage each kind in its own collection. Use Africa/Lagos when entering dates; public pages format dates for the same timezone." },
  { id: "pages-blocks", title: "Pages and blocks", text: "Pages and Home use approved structured blocks. Add only the blocks needed, preview the page, and publish after checking links, media and search metadata." },
  { id: "faq-testimonials", title: "FAQ and testimonials", text: "Place FAQs in the relevant public sections. Testimonials require confirmed adult consent before they can be published; never add a child's name or photo." },
  { id: "media-alt-text", title: "Media and alt text", text: "Upload images or PDFs through Media. Every image needs concise, descriptive alt text. Video files do not belong in the Media Library." },
  { id: "users-invites", title: "Users and invites", text: "An Admin invites staff from Settings → Users. The invitation email lets the person set their own password. Disable an account to block future admin access." },
  { id: "roles-permissions", title: "Roles and permissions", text: "Admins manage role permissions in Settings → Roles. Grant only the access needed. The system Admin role is locked; user, role and audit access are not grantable through the permission matrix." },
  { id: "audit-logs", title: "Audit logs", text: "Settings → Audit Logs is read-only and records important content, role and user changes. Entries capture labels and safe metadata, not message bodies or credentials." },
];

export async function CMSGuide(props: AdminViewServerProps) {
  const { initPageResult } = props;
  const req = initPageResult.req;
  if (!req.user) redirect("/cms/login?redirect=%2Fcms%2Fguide");
  if (!(await isSystemAdminRequest(req))) redirect("/cms/unauthorized");

  return (
    <Gutter>
      <article className="terralearn-cms-guide">
        <header>
          <p className="terralearn-dashboard-eyebrow">Staff reference</p>
          <h1>TerraLearn CMS Guide</h1>
          <p>Practical notes for managing TerraLearn&apos;s stories, media and public pages.</p>
        </header>
        <nav aria-label="Guide sections" className="terralearn-cms-guide__toc">
          {GUIDE_SECTIONS.map(({ id, title }) => <a href={`#${id}`} key={id}>{title}</a>)}
        </nav>
        <div className="terralearn-cms-guide__sections">
          {GUIDE_SECTIONS.map(({ id, title, text }) => (
            <section id={id} key={id}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </article>
    </Gutter>
  );
}