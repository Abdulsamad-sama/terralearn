import Link from "next/link";
import {
  BookOpen,
  Video,
  FolderTree,
  GraduationCap,
  LayoutTemplate,
  Users,
  Mail,
  FileText,
  Activity,
  Settings,
  CheckCircle,
  AlertCircle,
  Info,
  Globe,
  Eye,
  EyeOff,
  Pencil,
  Shield,
} from "lucide-react";

function DocSection({ id, icon, title, children }: { id: string; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
        <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 shrink-0">
          {icon}
        </div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Note({ type = "info", children }: { type?: "info" | "warning" | "success"; children: React.ReactNode }) {
  const styles = {
    info: "bg-blue-50 border-blue-200 text-blue-800",
    warning: "bg-amber-50 border-amber-200 text-amber-800",
    success: "bg-green-50 border-green-200 text-green-800",
  };
  const icons = {
    info: <Info className="w-4 h-4 shrink-0 mt-0.5" />,
    warning: <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />,
    success: <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />,
  };
  return (
    <div className={`flex gap-2 p-4 rounded-lg border text-sm ${styles[type]}`}>
      {icons[type]}
      <div>{children}</div>
    </div>
  );
}

function Field({ name, required, children }: { name: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <div className="flex items-center gap-2 mb-1">
        <code className="text-sm font-mono font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">{name}</code>
        {required && <span className="text-xs font-semibold text-red-500 uppercase tracking-wide">Required</span>}
      </div>
      <div className="text-sm text-gray-600">{children}</div>
    </div>
  );
}

const toc = [
  { id: "overview", label: "Overview" },
  { id: "roles", label: "Roles & Permissions" },
  { id: "content-workflow", label: "Content Workflow" },
  { id: "content", label: "Managing Content" },
  { id: "videos", label: "Uploading Videos" },
  { id: "topics", label: "Managing Topics" },
  { id: "programs", label: "Managing Courses & Events" },
  { id: "pages", label: "Managing Pages" },
  { id: "team", label: "Team Profiles" },
  { id: "subscribers", label: "Subscribers" },
  { id: "inquiries", label: "Inquiries" },
  { id: "audit-log", label: "Audit Log" },
  { id: "settings", label: "Settings" },
  { id: "seo-guide", label: "SEO Quick Guide" },
  { id: "slug-guide", label: "URL Slug Rules" },
];

import { requireRole } from "@/lib/_legacy/auth-check";

export default async function AdminDocsPage() {
  await requireRole("ADMIN", "EDITOR");
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">TerraLearn CMS Guide</h1>
        <p className="text-gray-500 mt-2 text-lg">
          A complete reference for Admins and Editors on how to use the TerraLearn content management system.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Table of Contents — sticky sidebar */}
        <aside className="lg:w-56 shrink-0">
          <div className="sticky top-8 bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">On This Page</p>
            <nav className="space-y-1">
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block text-sm text-gray-600 hover:text-teal-600 hover:bg-teal-50 px-2 py-1 rounded transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 space-y-12 min-w-0">

          {/* Overview */}
          <section id="overview" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Overview</h2>
            </div>
            <div className="prose prose-gray max-w-none space-y-4 text-sm text-gray-700 leading-relaxed">
              <p>
                The TerraLearn CMS is the editorial control centre for everything on the public website. Through this system you can publish
                environmental education stories and videos, manage topics, programs, team profiles, and more — all without touching code.
              </p>
              <p>
                The CMS is divided into two main areas:
              </p>
              <ul className="list-disc ml-6 space-y-1">
                <li><strong>Content area</strong> — Content, Videos, Topics, Programs, Pages</li>
                <li><strong>Organisation area</strong> — Team, Subscribers, Inquiries</li>
                <li><strong>System area</strong> — Audit Log, Settings, this Guide</li>
              </ul>
              <Note type="info">
                Everything you publish here directly affects what visitors see on the public website. Always review your content carefully before publishing.
              </Note>
            </div>
          </section>

          {/* Roles */}
          <DocSection id="roles" icon={<Shield className="w-5 h-5" />} title="Roles & Permissions">
            <p className="text-sm text-gray-700">There are two CMS roles in V1:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-teal-200 bg-teal-50 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-teal-700" />
                  <span className="font-bold text-teal-900">ADMIN</span>
                </div>
                <ul className="text-sm text-teal-800 space-y-1 list-disc ml-4">
                  <li>Full access to all CMS sections</li>
                  <li>Can create, edit, and <strong>publish</strong> any content</li>
                  <li>Can manage users and assign roles</li>
                  <li>Can change global Settings</li>
                  <li>Can delete any record</li>
                  <li>Can view Audit Logs</li>
                </ul>
              </div>
              <div className="border border-gray-200 bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-gray-600" />
                  <span className="font-bold text-gray-900">EDITOR</span>
                </div>
                <ul className="text-sm text-gray-700 space-y-1 list-disc ml-4">
                  <li>Can create and edit content, videos, topics, courses/events, and team profiles</li>
                  <li>Can save drafts and <strong>submit content for review</strong></li>
                  <li>Cannot directly publish content (unless Admin enables it)</li>
                  <li>Cannot change Settings or view Audit Logs</li>
                  <li>Cannot manage users</li>
                </ul>
              </div>
            </div>
            <Note type="warning">
              Your role is set by an Admin. If you need more access than your current role provides, contact your system administrator.
            </Note>
          </DocSection>

          {/* Content Workflow */}
          <DocSection id="content-workflow" icon={<CheckCircle className="w-5 h-5" />} title="Content Workflow (Status Stages)">
            <p className="text-sm text-gray-700">
              Every piece of content moves through a series of statuses. Understanding these statuses helps you know exactly where your content is in the publishing process.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700 border-b">Status</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700 border-b">Meaning</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700 border-b">Who can set it?</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700 border-b">Visible on website?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-4 py-3"><span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-mono font-semibold">DRAFT</span></td>
                    <td className="px-4 py-3 text-gray-600">Work in progress — incomplete or not yet ready</td>
                    <td className="px-4 py-3 text-gray-600">Admin, Editor</td>
                    <td className="px-4 py-3"><EyeOff className="w-4 h-4 text-gray-400" /></td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3"><span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-xs font-mono font-semibold">READY_FOR_REVIEW</span></td>
                    <td className="px-4 py-3 text-gray-600">Editor has finished and is requesting Admin approval</td>
                    <td className="px-4 py-3 text-gray-600">Admin, Editor</td>
                    <td className="px-4 py-3"><EyeOff className="w-4 h-4 text-gray-400" /></td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3"><span className="bg-orange-100 text-orange-800 px-2 py-0.5 rounded text-xs font-mono font-semibold">CHANGES_REQUESTED</span></td>
                    <td className="px-4 py-3 text-gray-600">Admin reviewed and sent it back with feedback</td>
                    <td className="px-4 py-3 text-gray-600">Admin only</td>
                    <td className="px-4 py-3"><EyeOff className="w-4 h-4 text-gray-400" /></td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3"><span className="bg-teal-100 text-teal-800 px-2 py-0.5 rounded text-xs font-mono font-semibold">PUBLISHED</span></td>
                    <td className="px-4 py-3 text-gray-600">Live and visible to all visitors</td>
                    <td className="px-4 py-3 text-gray-600">Admin only</td>
                    <td className="px-4 py-3"><Eye className="w-4 h-4 text-teal-600" /></td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3"><span className="bg-red-100 text-red-800 px-2 py-0.5 rounded text-xs font-mono font-semibold">ARCHIVED</span></td>
                    <td className="px-4 py-3 text-gray-600">Retired — removed from the website but kept in the database</td>
                    <td className="px-4 py-3 text-gray-600">Admin only</td>
                    <td className="px-4 py-3"><EyeOff className="w-4 h-4 text-gray-400" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <Note type="success">
              <strong>Typical flow for Editors:</strong> Write → Save as Draft → Make it perfect → Submit for Review → Admin publishes it.
            </Note>
          </DocSection>

          {/* Content */}
          <DocSection id="content" icon={<BookOpen className="w-5 h-5" />} title="Managing Content">
            <p className="text-sm text-gray-700">
              Content is the core of TerraLearn. Each content item is an environmental education story or video that appears on the public Explore page at <code className="text-teal-600 bg-teal-50 px-1 rounded">/explore</code>.
            </p>

            <h3 className="font-semibold text-gray-900 mt-6">Creating a new content item</h3>
            <ol className="list-decimal ml-6 text-sm text-gray-700 space-y-2">
              <li>Go to <strong>Content</strong> in the sidebar → click <strong>Add New Content</strong>.</li>
              <li>Fill in all fields in the form (see field descriptions below).</li>
              <li>In the Publishing panel on the right, either <strong>Save as Draft</strong> (to continue later) or <strong>Submit for Review</strong> (when finished).</li>
              <li>An Admin will review and publish the content.</li>
            </ol>

            <h3 className="font-semibold text-gray-900 mt-6">Field descriptions</h3>
            <div className="space-y-3">
              <Field name="Title" required>
                The headline of the content. Make it specific and engaging. Example: <em>&quot;Why Climate Change Affects Nigerian Farmers First&quot;</em>. Avoid vague titles like &quot;Climate Story&quot;.
              </Field>
              <Field name="URL Slug" required>
                The unique URL path for this content. It must be <strong>lowercase</strong> with <strong>hyphens instead of spaces</strong>, and no special characters. Example: <code>why-climate-affects-farmers</code> becomes <code>/explore/why-climate-affects-farmers</code>. Once published, do not change the slug — it will break existing links.
              </Field>
              <Field name="Excerpt">
                A short, punchy summary (1–2 sentences, under 160 characters) shown on content cards in the Explore page. Think of it like a newspaper subheadline — it should make someone want to click.
              </Field>
              <Field name="Full Description">
                The full body text shown on the content detail page. Explain what the content covers, what learners will discover, and why it matters. You can write several paragraphs here.
              </Field>
              <Field name="Thumbnail URL">
                A direct URL to an image hosted online (e.g. on Cloudinary or a CDN). Recommended size: <strong>1280×720px (16:9 ratio)</strong>. This is the image shown on content cards.
              </Field>
              <Field name="Video URL">
                After uploading a video via <strong>Videos → Upload Video</strong>, Mux gives you a playback URL. Paste it here in the format: <code>https://stream.mux.com/YOUR_PLAYBACK_ID.m3u8</code>. You can also paste a YouTube or Vimeo link here for external videos.
              </Field>
              <Field name="Duration (Seconds)">
                The total length of the video in seconds. Use this to display &quot;7 min watch&quot; labels on the site. To convert: multiply minutes by 60. (7 minutes = 420 seconds.)
              </Field>
              <Field name="Min Age / Max Age">
                The intended age range for this content. TerraLearn primarily serves ages 5–17. Example: set Min to 8 and Max to 12 for primary-school content. Leave both blank if it is for all ages.
              </Field>
              <Field name="Featured Content">
                Check this box to feature this content on the home page and at the top of the Explore page. Only feature 2–4 items at a time for maximum impact.
              </Field>
              <Field name="SEO Title">
                The title shown in Google search results and browser tabs. If you leave this blank, the system uses your content&apos;s Title automatically. Max 60 characters.
              </Field>
              <Field name="SEO Description">
                The snippet shown under your title in Google results. If left blank, the system uses your Excerpt. Max 160 characters.
              </Field>
            </div>

            <Note type="info">
              After saving or publishing content, the Explore page and the individual content detail page are automatically refreshed. You do not need to do anything extra.
            </Note>
          </DocSection>

          {/* Videos */}
          <DocSection id="videos" icon={<Video className="w-5 h-5" />} title="Uploading Videos">
            <p className="text-sm text-gray-700">
              TerraLearn uses <strong>Mux</strong> to host and deliver videos. Videos are uploaded directly to Mux for high-quality, fast streaming anywhere in the world.
            </p>

            <h3 className="font-semibold text-gray-900 mt-6">How to upload a video</h3>
            <ol className="list-decimal ml-6 text-sm text-gray-700 space-y-2">
              <li>Go to <strong>Videos</strong> in the sidebar → click <strong>Upload Video</strong>.</li>
              <li>The page will initialise a direct upload connection to Mux automatically.</li>
              <li>Select your video file using the uploader. Mux accepts MP4, MOV, MKV, and most standard video formats.</li>
              <li>Wait for the upload to complete. You will see a green success screen.</li>
              <li>Go back to <strong>Videos</strong> — your video will appear with status <strong>PROCESSING</strong>. This is normal. Mux typically finishes processing within 2–5 minutes.</li>
              <li>Once the status changes to <strong>READY</strong>, copy the Mux playback URL and paste it into the <strong>Video URL</strong> field when creating or editing a Content item.</li>
            </ol>

            <h3 className="font-semibold text-gray-900 mt-6">Video statuses</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                <span className="font-mono font-semibold text-gray-700 w-28 shrink-0">PROCESSING</span>
                <span className="text-gray-600">Mux is preparing your video. Wait 2–5 minutes before using it.</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-teal-50 border border-teal-200">
                <span className="font-mono font-semibold text-teal-700 w-28 shrink-0">READY</span>
                <span className="text-gray-600">The video is ready to use. Copy its playback URL into your Content item.</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
                <span className="font-mono font-semibold text-red-700 w-28 shrink-0">ERRORED</span>
                <span className="text-gray-600">Something went wrong during processing. Try uploading the video again or contact a developer.</span>
              </div>
            </div>

            <Note type="warning">
              Do not delete a Video record from the CMS if a published Content item is using its URL — the video will stop playing on the public site.
            </Note>
          </DocSection>

          {/* Topics */}
          <DocSection id="topics" icon={<FolderTree className="w-5 h-5" />} title="Managing Topics">
            <p className="text-sm text-gray-700">
              Topics are subject-area tags that visitors use to filter content on the Explore page. Examples: <em>Climate Change</em>, <em>Biodiversity</em>, <em>Water & Sanitation</em>, <em>Food Systems</em>.
            </p>

            <h3 className="font-semibold text-gray-900 mt-6">Field descriptions</h3>
            <div className="space-y-3">
              <Field name="Topic Name" required>
                A short, clear label. Keep it to 2–3 words maximum. Examples: &quot;Climate Change&quot;, &quot;Air Quality&quot;, &quot;Deforestation&quot;.
              </Field>
              <Field name="URL Slug" required>
                Lowercase, hyphens only. This is used in the URL when filtering: <code>/explore?topic=climate-change</code>. Once a topic is in use, do not change its slug as it will break existing filter links.
              </Field>
              <Field name="Description">
                1–2 sentences describing what this topic covers. Shown when visitors click on a topic to filter content.
              </Field>
            </div>

            <Note type="info">
              After creating a topic, you can assign it to content items when creating or editing a Content record. One content item can have multiple topics.
            </Note>
          </DocSection>

          {/* Courses/Events */}
          <DocSection id="programs" icon={<GraduationCap className="w-5 h-5" />} title="Managing Courses & Events">
            <p className="text-sm text-gray-700">
              Courses and events are structured educational offerings that TerraLearn markets to schools and learners. They appear on the <code>/courses</code> and <code>/events</code> pages.
            </p>

            <h3 className="font-semibold text-gray-900 mt-6">Field descriptions</h3>
            <div className="space-y-3">
              <Field name="Program Name" required>
                The full, official name of the programme. Example: <em>&quot;TerraLearn Young Explorers Programme&quot;</em>.
              </Field>
              <Field name="URL Slug" required>
                Lowercase, hyphens. Becomes: <code>/programs/young-explorers</code>.
              </Field>
              <Field name="Description">
                A paragraph explaining the programme&apos;s purpose, who it is for, and what participants will learn or achieve.
              </Field>
              <Field name="Status">
                Controls the call-to-action on the public page:
                <ul className="list-disc ml-4 mt-1 space-y-1">
                  <li><strong>Coming Soon</strong> — Shows a &quot;Notify Me&quot; or &quot;Coming Soon&quot; badge. Use this before a programme is ready to launch.</li>
                  <li><strong>Open for Enrollment</strong> — Shows an enrolment call-to-action. Use when accepting sign-ups.</li>
                  <li><strong>Closed</strong> — Shows the programme as no longer accepting applications.</li>
                </ul>
              </Field>
              <Field name="Price">
                The enrolment fee in the selected currency. Leave blank or enter 0 for free programmes.
              </Field>
              <Field name="Currency">
                Select the currency for the price. Default is NGN (Nigerian Naira).
              </Field>
            </div>

            <h3 className="font-semibold text-gray-900 mt-6">Managing Lessons</h3>
            <p className="text-sm text-gray-700 mt-2 mb-4">
              Each Course or Event can have multiple <strong>Lessons</strong> (its curriculum). You can build the curriculum directly within the same page by clicking <strong>Add Lesson</strong>.
            </p>
            <div className="space-y-3">
              <Field name="Lesson Title" required>
                The name of the lesson (e.g., <em>Welcome to the Program</em>).
              </Field>
              <Field name="URL Slug" required>
                Lowercase, hyphens. Used in URLs for accessing the lesson.
              </Field>
              <Field name="Lesson Content">
                The main text, notes, or instructions for the lesson.
              </Field>
              <Field name="Video URL">
                Optional link to the lesson&apos;s video (e.g., a YouTube or Mux URL).
              </Field>
              <Field name="Publish Status">
                Check the box to make the lesson available to enrolled students. Uncheck to hide it.
              </Field>
              <Field name="Ordering">
                Use the up/down arrows on a lesson card to reorder it within the curriculum.
              </Field>
            </div>
          </DocSection>

          {/* Pages */}
          <DocSection id="pages" icon={<LayoutTemplate className="w-5 h-5" />} title="Managing Pages">
            <p className="text-sm text-gray-700">
              Pages are general-purpose website pages managed through the CMS — things like custom landing pages, policy pages, or additional informational pages beyond the main site sections.
            </p>

            <Note type="warning">
              The core pages of TerraLearn (Home, About, Impact, Get Involved, etc.) are built directly into the codebase and are <strong>not</strong> managed from the Pages section. Only use Pages for truly custom, standalone pages.
            </Note>

            <h3 className="font-semibold text-gray-900 mt-6">Field descriptions</h3>
            <div className="space-y-3">
              <Field name="Page Title" required>
                The main heading visible at the top of the page. Example: <em>&quot;Environmental Education Resources&quot;</em>.
              </Field>
              <Field name="URL Slug" required>
                Lowercase, hyphens. Becomes: <code>/pages/your-slug</code>. Cannot be changed after publishing.
              </Field>
              <Field name="Page Content (Markdown)">
                The full page body. Supports Markdown formatting:
                <ul className="list-disc ml-4 mt-1 text-xs space-y-1 font-mono">
                  <li><code># Heading 1</code>, <code>## Heading 2</code></li>
                  <li><code>**bold text**</code>, <code>*italic text*</code></li>
                  <li><code>- Bullet point</code></li>
                  <li><code>[Link text](https://url.com)</code></li>
                </ul>
              </Field>
              <Field name="Publish to live site">
                When checked, this page is publicly accessible. When unchecked, it is hidden (even if someone knows the URL).
              </Field>
              <Field name="SEO Title / SEO Description">
                Optional. Overrides the global defaults for this page&apos;s search engine appearance.
              </Field>
            </div>
          </DocSection>

          {/* Team */}
          <DocSection id="team" icon={<Users className="w-5 h-5" />} title="Team Profiles">
            <p className="text-sm text-gray-700">
              Team profiles appear on the public About / Team page. Only published profiles are visible to visitors.
            </p>

            <h3 className="font-semibold text-gray-900 mt-6">Field descriptions</h3>
            <div className="space-y-3">
              <Field name="Full Name" required>
                The person&apos;s full name exactly as it should appear on the website.
              </Field>
              <Field name="Role / Title">
                Their position at TerraLearn. Example: <em>&quot;Co-Founder & Head of Content&quot;</em>.
              </Field>
              <Field name="Bio">
                A 2–4 sentence professional biography. Focus on their expertise, background, and connection to TerraLearn&apos;s mission. Write in the third person: &quot;Amina is...&quot; not &quot;I am...&quot;.
              </Field>
              <Field name="Photo URL">
                A direct URL to a professional headshot. Recommended: square crop, at least 400×400px. Upload to your media host first, then paste the link here.
              </Field>
              <Field name="Social Link">
                One professional link — LinkedIn is preferred. Example: <code>https://www.linkedin.com/in/amina-yusuf</code>.
              </Field>
              <Field name="Sort Order">
                Controls the order profiles appear on the page. Enter 1 for first, 2 for second, etc. Leave at 0 to sort alphabetically.
              </Field>
              <Field name="Publish profile on site">
                When checked, this profile is visible on the public Team page. Uncheck to hide a profile temporarily without deleting it.
              </Field>
            </div>
          </DocSection>

          {/* Subscribers */}
          <DocSection id="subscribers" icon={<Mail className="w-5 h-5" />} title="Subscribers">
            <p className="text-sm text-gray-700">
              This section shows everyone who has signed up for the TerraLearn newsletter through the website footer or any other newsletter form.
            </p>
            <div className="space-y-3 text-sm text-gray-700">
              <p>From the Subscribers list you can:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>See each subscriber&apos;s email address and the date they signed up.</li>
                <li>See the <strong>Source</strong> — where on the site they subscribed (e.g. &quot;footer&quot;, &quot;homepage&quot;).</li>
                <li>See their <strong>Status</strong> — whether they are ACTIVE or have UNSUBSCRIBED.</li>
              </ul>
              <Note type="info">
                Subscriber data should only be used for sending TerraLearn newsletters and updates. Do not share or export subscriber data with third parties. This is required by data protection law.
              </Note>
            </div>
          </DocSection>

          {/* Inquiries */}
          <DocSection id="inquiries" icon={<FileText className="w-5 h-5" />} title="Inquiries">
            <p className="text-sm text-gray-700">
              Inquiries are contact form submissions from the public Contact page — typically from schools, NGOs, potential partners, or general visitors.
            </p>
            <div className="space-y-3 text-sm text-gray-700">
              <ul className="list-disc ml-6 space-y-1">
                <li>Each inquiry shows the sender&apos;s <strong>name</strong>, <strong>email</strong>, <strong>subject</strong>, and <strong>message</strong>.</li>
                <li>Inquiries have a <strong>Status</strong>: NEW (not yet read), READ (opened), or RESPONDED (you have replied).</li>
                <li>Update the status after reading or responding to an inquiry to keep the inbox organised.</li>
                <li>Reply to inquiries using your email client — the sender&apos;s email is a clickable link.</li>
              </ul>
              <Note type="warning">
                Inquiries may contain personal information (name, email, organisation). Handle them with care and delete sensitive inquiries when no longer needed.
              </Note>
            </div>
          </DocSection>

          {/* Audit Log */}
          <DocSection id="audit-log" icon={<Activity className="w-5 h-5" />} title="Audit Log">
            <p className="text-sm text-gray-700">
              The Audit Log is a read-only record of all important actions taken in the CMS. It helps Admins understand who changed what and when.
            </p>
            <div className="space-y-3 text-sm text-gray-700">
              <p>Recorded actions include:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>Content published, updated, or deleted</li>
                <li>Videos uploaded or removed</li>
                <li>Pages published or unpublished</li>
                <li>Team profiles created or hidden</li>
                <li>Settings changed</li>
              </ul>
              <p>Each log entry shows:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li><strong>Timestamp</strong> — Exact date and time of the action.</li>
                <li><strong>User / Actor</strong> — The user ID of who performed the action.</li>
                <li><strong>Action</strong> — What was done (e.g. &quot;published&quot;, &quot;deleted&quot;).</li>
                <li><strong>Entity</strong> — The type and ID of the record that was changed.</li>
              </ul>
              <Note type="info">
                The Audit Log is only accessible to Admins. It cannot be edited or deleted, and serves as a permanent record of CMS activity.
              </Note>
            </div>
          </DocSection>

          {/* Settings */}
          <DocSection id="settings" icon={<Settings className="w-5 h-5" />} title="Settings">
            <p className="text-sm text-gray-700">
              Settings allow Admins to configure global site behaviour. Only Admins can change settings.
            </p>
            <div className="space-y-3 text-sm text-gray-700">
              <h3 className="font-semibold text-gray-900">Site settings</h3>
              <ul className="list-disc ml-6 space-y-1">
                <li><strong>Site Name</strong> — Appears in the browser tab and footer.</li>
                <li><strong>Default SEO Title</strong> — Fallback title for pages without their own SEO title.</li>
                <li><strong>Default SEO Description</strong> — Fallback meta description for pages without their own.</li>
                <li><strong>Logo URL</strong> — URL to the site logo used in the header and footer.</li>
              </ul>
              <h3 className="font-semibold text-gray-900">Email settings</h3>
              <ul className="list-disc ml-6 space-y-1">
                <li><strong>Support Email</strong> — Where users can reach TerraLearn. Used as Reply-To on outgoing emails.</li>
                <li><strong>System Sender</strong> — The From address for automated system emails. Must be verified in Resend.</li>
                <li><strong>Admin Notification Email</strong> — Where internal alerts go (new inquiries, subscriber alerts, etc.).</li>
              </ul>
              <h3 className="font-semibold text-gray-900">Content settings</h3>
              <ul className="list-disc ml-6 space-y-1">
                <li><strong>Require Admin approval</strong> — When enabled, only Admins can publish content. Editors can only draft and submit for review.</li>
              </ul>
              <h3 className="font-semibold text-gray-900">Integrations</h3>
              <ul className="list-disc ml-6 space-y-1">
                <li><strong>Enable Mux Uploads</strong> — Toggles the video upload feature on/off.</li>
              </ul>
              <Note type="warning">
                <strong>Never store API keys, passwords, or secret tokens in Settings.</strong> Those must stay in environment variables managed by a developer. The Settings page is for non-sensitive configuration only.
              </Note>
            </div>
          </DocSection>

          {/* SEO Guide */}
          <DocSection id="seo-guide" icon={<Globe className="w-5 h-5" />} title="SEO Quick Guide">
            <p className="text-sm text-gray-700">
              Good SEO means TerraLearn appears in Google when young Nigerians search for environmental education. Here are the key rules:
            </p>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 bg-white rounded-lg p-4 space-y-2">
                  <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">SEO Title</p>
                  <ul className="list-disc ml-4 space-y-1">
                    <li>Maximum <strong>60 characters</strong></li>
                    <li>Include the main keyword near the start</li>
                    <li>Format: <em>Topic | TerraLearn</em></li>
                    <li>Example: <em>&quot;Climate Change for Kids | TerraLearn&quot;</em></li>
                  </ul>
                </div>
                <div className="border border-gray-200 bg-white rounded-lg p-4 space-y-2">
                  <p className="font-semibold text-gray-900 text-xs uppercase tracking-wide">SEO Description</p>
                  <ul className="list-disc ml-4 space-y-1">
                    <li>Maximum <strong>160 characters</strong></li>
                    <li>Summarise what makes this content unique</li>
                    <li>Include a gentle call-to-action</li>
                    <li>Example: <em>&quot;Discover how climate change affects Nigerian communities in this interactive story for children aged 8–14. Watch, explore and learn.&quot;</em></li>
                  </ul>
                </div>
              </div>
              <Note type="info">
                If you leave SEO fields blank, the system automatically uses the content Title and Excerpt. This is fine for most content — only override them when you want a specifically different Google appearance.
              </Note>
            </div>
          </DocSection>

          {/* Slug Guide */}
          <DocSection id="slug-guide" icon={<FileText className="w-5 h-5" />} title="URL Slug Rules">
            <p className="text-sm text-gray-700">
              A URL slug is the part of a web address that identifies a specific page. For example, in <code className="bg-gray-100 px-1 rounded">/explore/why-climate-matters</code>, the slug is <code className="bg-gray-100 px-1 rounded">why-climate-matters</code>.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                <p className="font-semibold text-green-800 text-sm mb-2">✓ Good slugs</p>
                <ul className="text-sm text-green-700 font-mono space-y-1">
                  <li>climate-change-nigeria</li>
                  <li>why-trees-matter</li>
                  <li>water-conservation-guide</li>
                  <li>about-terralearn</li>
                </ul>
              </div>
              <div className="border border-red-200 bg-red-50 rounded-lg p-4">
                <p className="font-semibold text-red-800 text-sm mb-2">✗ Bad slugs (avoid these)</p>
                <ul className="text-sm text-red-700 font-mono space-y-1">
                  <li>Climate Change Nigeria (spaces)</li>
                  <li>Why_Trees_Matter (underscores)</li>
                  <li>water&conservation! (special chars)</li>
                  <li>ABOUT-TERRALEARN (uppercase)</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm text-gray-700">
              <p><strong>Rules to follow:</strong></p>
              <ul className="list-disc ml-6 space-y-1">
                <li>Only use <strong>lowercase letters</strong>, <strong>numbers</strong>, and <strong>hyphens</strong> (-)</li>
                <li>No spaces — use a hyphen instead</li>
                <li>No special characters: no !, @, #, &amp;, ?, /, etc.</li>
                <li>Keep it short but descriptive: 3–6 words is ideal</li>
                <li><strong>Never change a slug after publishing</strong> — existing links shared on social media or via Google will break</li>
              </ul>
            </div>
          </DocSection>

          {/* Footer note */}
          <div className="border-t border-gray-200 pt-8 text-center text-sm text-gray-400">
            <p>TerraLearn CMS Guide — Last updated September 2026. For technical issues, contact your system administrator.</p>
            <div className="mt-2">
              <Link href="/admin" className="text-teal-600 hover:underline">← Back to Dashboard</Link>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
