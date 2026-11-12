"use client"
import Link from "next/link";
import { redirect } from "next/navigation";
import { Gutter } from "@payloadcms/ui";
import type { AdminViewServerProps } from "payload";
import { isSystemAdminRequest } from "@/components/payload/access/role-access";
import { adminPath } from "@/lib/cms/routes";
import {
  BookOpen,
  Video,
  FolderTree,
  GraduationCap,
  LayoutTemplate,
  Mail,
  FileText,
  Activity,
  Globe,
  Eye,
  EyeOff,
  Pencil,
  Shield,
  ImageIcon,
  UserCircle,
  Megaphone,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";

// ─── Sub-components ────────────────────────────────────────────────────────

function DocSection({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      style={{
        scrollMarginTop: "2rem",
        border: "1px solid var(--theme-elevation-150)",
        borderRadius: "var(--style-radius-l)",
        background: "var(--theme-elevation-0)",
        boxShadow: "0 1px 2px rgb(20 59 50 / 6%)",
        padding: "1.5rem",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          marginBottom: "1.25rem",
          paddingBottom: "0.875rem",
          borderBottom: "1px solid var(--theme-elevation-100)",
        }}
      >
        <div
          style={{
            width: "2.25rem",
            height: "2.25rem",
            borderRadius: "0.5rem",
            background: "color-mix(in oklch, var(--theme-success-700) 12%, transparent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--theme-success-700)",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: "1.2rem",
            fontWeight: 700,
            color: "var(--theme-elevation-900)",
          }}
        >
          {title}
        </h2>
      </div>
      <div style={{ display: "grid", gap: "1rem" }}>{children}</div>
    </section>
  );
}

function Note({
  type = "info",
  children,
}: {
  type?: "info" | "warning" | "success";
  children: React.ReactNode;
}) {
  const cfg = {
    info: {
      bg: "var(--theme-elevation-50)",
      border: "var(--theme-elevation-200)",
      color: "var(--theme-elevation-800)",
      icon: (
        <Info
          style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.125rem" }}
        />
      ),
    },
    warning: {
      bg: "color-mix(in oklch, #f59e0b 8%, transparent)",
      border: "color-mix(in oklch, #f59e0b 35%, transparent)",
      color: "#92400e",
      icon: (
        <AlertCircle
          style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.125rem" }}
        />
      ),
    },
    success: {
      bg: "color-mix(in oklch, var(--theme-success-700) 10%, transparent)",
      border: "color-mix(in oklch, var(--theme-success-700) 30%, transparent)",
      color: "var(--theme-success-700)",
      icon: (
        <CheckCircle
          style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.125rem" }}
        />
      ),
    },
  }[type];

  return (
    <div
      style={{
        display: "flex",
        gap: "0.625rem",
        padding: "0.875rem 1rem",
        borderRadius: "0.5rem",
        border: `1px solid ${cfg.border}`,
        background: cfg.bg,
        color: cfg.color,
        fontSize: "0.875rem",
        lineHeight: 1.6,
      }}
    >
      {cfg.icon}
      <div>{children}</div>
    </div>
  );
}

function Field({
  name,
  required,
  children,
}: {
  name: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        border: "1px solid var(--theme-elevation-150)",
        borderRadius: "0.5rem",
        padding: "0.875rem 1rem",
        background: "var(--theme-elevation-0)",
      }}
    >
      <div
        style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}
      >
        <code
          style={{
            fontSize: "0.8125rem",
            fontFamily: "var(--font-mono, monospace)",
            fontWeight: 600,
            color: "var(--theme-success-700)",
            background: "color-mix(in oklch, var(--theme-success-700) 10%, transparent)",
            padding: "0.125rem 0.5rem",
            borderRadius: "0.25rem",
          }}
        >
          {name}
        </code>
        {required && (
          <span
            style={{
              fontSize: "0.6875rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "var(--theme-error-700)",
            }}
          >
            Required
          </span>
        )}
      </div>
      <div style={{ fontSize: "0.875rem", color: "var(--theme-elevation-700)", lineHeight: 1.6 }}>
        {children}
      </div>
    </div>
  );
}

function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: "gray" | "yellow" | "orange" | "green" | "red";
}) {
  type Tone = "gray" | "yellow" | "orange" | "green" | "red";
  const colours = {
    gray: {
      bg: "var(--theme-elevation-100)",
      color: "var(--theme-elevation-700)",
    },
    yellow: {
      bg: "color-mix(in oklch, #f59e0b 15%, transparent)",
      color: "#78350f",
    },
    orange: {
      bg: "color-mix(in oklch, #f97316 15%, transparent)",
      color: "#7c2d12",
    },
    green: {
      bg: "color-mix(in oklch, var(--theme-success-700) 12%, transparent)",
      color: "var(--theme-success-700)",
    },
    red: {
      bg: "color-mix(in oklch, var(--theme-error-700) 12%, transparent)",
      color: "var(--theme-error-700)",
    },
  } satisfies Record<Tone, { bg: string; color: string }>;
  const c = colours[tone];
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: "var(--font-mono, monospace)",
        fontSize: "0.75rem",
        fontWeight: 700,
        padding: "0.15rem 0.5rem",
        borderRadius: "0.25rem",
        background: c.bg,
        color: c.color,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

// ─── TOC ───────────────────────────────────────────────────────────────────

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "roles", label: "Roles & Permissions" },
  { id: "content-workflow", label: "Content Workflow" },
  { id: "content", label: "Articles & Videos" },
  { id: "videos", label: "Uploading Videos (Mux)" },
  { id: "topics", label: "Topics" },
  { id: "pages", label: "Pages & Blocks" },
  { id: "programs", label: "Courses & Programs" },
  { id: "media", label: "Media Library" },
  { id: "team", label: "Team Profiles" },
  { id: "subscribers", label: "Subscribers" },
  { id: "inquiries", label: "Inquiries" },
  { id: "audit-log", label: "Audit Log" },
  { id: "seo-guide", label: "SEO Quick Guide" },
  { id: "slug-guide", label: "URL Slug Rules" },
];

// ─── Page ──────────────────────────────────────────────────────────────────

export async function CMSGuide(props: AdminViewServerProps) {
  const { initPageResult } = props;
  const req = initPageResult.req;
  if (!req.user) redirect(`${adminPath("/login")}?redirect=${encodeURIComponent(adminPath("/guide"))}`);
  if (!(await isSystemAdminRequest(req))) redirect(adminPath("/unauthorized"));

  return (
    <Gutter>
      <article style={{ maxWidth: "72rem", paddingBlock: "1.5rem 3rem" }}>
        {/* ── Page header ── */}
        <header style={{ marginBottom: "2rem" }}>
          <p className="terralearn-dashboard-eyebrow">Staff Reference</p>
          <h1
            style={{
              margin: "0.35rem 0 0.5rem",
              fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
              lineHeight: 1.15,
              color: "var(--theme-elevation-900)",
            }}
          >
            TerraLearn CMS Guide
          </h1>
          <p
            style={{
              margin: 0,
              color: "var(--theme-elevation-600)",
              fontSize: "1.0625rem",
              lineHeight: 1.55,
            }}
          >
            A complete reference for Admins and Editors — publish stories, videos, topics, pages,
            and more without touching any code.
          </p>
        </header>

        <div style={{ display: "grid", gap: "1.5rem" }}>
          {/* ── TOC nav bar ── */}
          <nav
            aria-label="Guide sections"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem 1rem",
              padding: "1rem 1.25rem",
              border: "1px solid var(--theme-elevation-150)",
              borderRadius: "var(--style-radius-m)",
              background: "var(--theme-elevation-50)",
            }}
          >
            <p
              style={{
                margin: 0,
                width: "100%",
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.07em",
                color: "var(--theme-elevation-500)",
              }}
            >
              On this page
            </p>
            {TOC.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                style={{
                  fontSize: "0.875rem",
                  color: "var(--theme-success-700)",
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                {label}
              </a>
            ))}
          </nav>

          {/* ── Sections ── */}
          <div style={{ display: "grid", gap: "1.25rem" }}>
            {/* Overview */}
            <section
              id="overview"
              style={{
                scrollMarginTop: "2rem",
                border: "1px solid var(--theme-elevation-150)",
                borderRadius: "var(--style-radius-l)",
                background: "var(--theme-elevation-0)",
                boxShadow: "0 1px 2px rgb(20 59 50 / 6%)",
                padding: "1.5rem",
              }}
            >
              <h2
                style={{
                  margin: "0 0 1rem",
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  color: "var(--theme-elevation-900)",
                }}
              >
                Overview
              </h2>
              <div
                style={{
                  fontSize: "0.9375rem",
                  color: "var(--theme-elevation-700)",
                  lineHeight: 1.65,
                  display: "grid",
                  gap: "0.75rem",
                }}
              >
                <p style={{ margin: 0 }}>
                  The TerraLearn CMS is the editorial control centre for everything visible on the
                  public website. Through this system you can publish environmental education stories
                  and videos, manage topics, pages, programs, team profiles, and more — all without
                  touching code.
                </p>
                <p style={{ margin: 0 }}>The CMS is divided into three areas:</p>
                <ul style={{ margin: 0, paddingLeft: "1.5rem", display: "grid", gap: "0.375rem" }}>
                  <li>
                    <strong>Content</strong> — Articles, Videos, Topics, Media Library
                  </li>
                  <li>
                    <strong>Organisation</strong> — Team Profiles, Subscribers, Inquiries, Programs
                  </li>
                  <li>
                    <strong>System</strong> — Users, Audit Log, Site Settings, this Guide
                  </li>
                </ul>
                <Note type="info">
                  Everything you publish here <strong>directly affects what visitors see</strong> on
                  the public website. Always review content carefully before publishing — use the
                  draft and review stages to check your work first.
                </Note>
              </div>
            </section>

            {/* Roles */}
            <DocSection
              id="roles"
              icon={<Shield style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Roles & Permissions"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                There are two CMS roles in V1. Your role is set by an Admin.
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))",
                  gap: "1rem",
                }}
              >
                {/* Admin card */}
                <div
                  style={{
                    border: "1px solid color-mix(in oklch, var(--theme-success-700) 35%, transparent)",
                    borderRadius: "0.75rem",
                    background: "color-mix(in oklch, var(--theme-success-700) 8%, transparent)",
                    padding: "1rem",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Shield
                      style={{ width: "1.125rem", height: "1.125rem", color: "var(--theme-success-700)" }}
                    />
                    <span style={{ fontWeight: 700, color: "var(--theme-success-700)" }}>ADMIN</span>
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.25rem",
                      fontSize: "0.875rem",
                      color: "var(--theme-elevation-800)",
                      display: "grid",
                      gap: "0.25rem",
                    }}
                  >
                    <li>Full access to all CMS sections</li>
                    <li>
                      Can create, edit, and <strong>publish</strong> any content
                    </li>
                    <li>Can manage users and assign roles</li>
                    <li>Can change global Site Settings</li>
                    <li>Can delete any record</li>
                    <li>Can view Audit Logs</li>
                  </ul>
                </div>
                {/* Editor card */}
                <div
                  style={{
                    border: "1px solid var(--theme-elevation-150)",
                    borderRadius: "0.75rem",
                    background: "var(--theme-elevation-50)",
                    padding: "1rem",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Pencil
                      style={{ width: "1.125rem", height: "1.125rem", color: "var(--theme-elevation-600)" }}
                    />
                    <span style={{ fontWeight: 700, color: "var(--theme-elevation-900)" }}>EDITOR</span>
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.25rem",
                      fontSize: "0.875rem",
                      color: "var(--theme-elevation-700)",
                      display: "grid",
                      gap: "0.25rem",
                    }}
                  >
                    <li>Can create and edit articles, videos, topics, media, programs, and team profiles</li>
                    <li>
                      Can save drafts and <strong>submit for review</strong>
                    </li>
                    <li>Cannot directly publish (unless Admin enables it)</li>
                    <li>Cannot view or change Settings</li>
                    <li>Cannot view Audit Logs or manage users</li>
                  </ul>
                </div>
              </div>
              <Note type="warning">
                Your role is set by an Admin. If you need more access than your current role
                provides, contact your system administrator. Never share your login credentials with
                anyone.
              </Note>
            </DocSection>

            {/* Content Workflow */}
            <DocSection
              id="content-workflow"
              icon={<CheckCircle style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Content Workflow — Status Stages"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Every article or video moves through a series of statuses. Understanding these helps
                you know exactly where your content is in the publishing process.
              </p>
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    fontSize: "0.875rem",
                    borderCollapse: "collapse",
                    border: "1px solid var(--theme-elevation-150)",
                    borderRadius: "0.5rem",
                    overflow: "hidden",
                  }}
                >
                  <thead style={{ background: "var(--theme-elevation-50)" }}>
                    <tr>
                      {["Status", "What it means", "Who can set it", "Visible on site?"].map((h) => (
                        <th
                          key={h}
                          style={{
                            textAlign: "left",
                            padding: "0.75rem 1rem",
                            fontWeight: 600,
                            color: "var(--theme-elevation-700)",
                            borderBottom: "1px solid var(--theme-elevation-150)",
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        {
                          label: "DRAFT",
                          tone: "gray",
                          meaning: "Work in progress — not yet ready for review",
                          who: "Admin, Editor",
                          visible: false,
                        },
                        {
                          label: "READY_FOR_REVIEW",
                          tone: "yellow",
                          meaning: "Editor finished — waiting for Admin to approve",
                          who: "Admin, Editor",
                          visible: false,
                        },
                        {
                          label: "CHANGES_REQUESTED",
                          tone: "orange",
                          meaning: "Admin reviewed and sent it back with feedback",
                          who: "Admin only",
                          visible: false,
                        },
                        {
                          label: "PUBLISHED",
                          tone: "green",
                          meaning: "Live — visible to all public visitors",
                          who: "Admin only",
                          visible: true,
                        },
                        {
                          label: "ARCHIVED",
                          tone: "red",
                          meaning: "Retired — hidden from the site, kept in database",
                          who: "Admin only",
                          visible: false,
                        },
                      ] as const
                    ).map((row, i) => (
                      <tr
                        key={row.label}
                        style={{
                          background:
                            i % 2 === 0
                              ? "var(--theme-elevation-0)"
                              : "var(--theme-elevation-50)",
                        }}
                      >
                        <td
                          style={{
                            padding: "0.75rem 1rem",
                            borderBottom: "1px solid var(--theme-elevation-100)",
                          }}
                        >
                          <StatusBadge label={row.label} tone={row.tone} />
                        </td>
                        <td
                          style={{
                            padding: "0.75rem 1rem",
                            color: "var(--theme-elevation-700)",
                            borderBottom: "1px solid var(--theme-elevation-100)",
                          }}
                        >
                          {row.meaning}
                        </td>
                        <td
                          style={{
                            padding: "0.75rem 1rem",
                            color: "var(--theme-elevation-700)",
                            borderBottom: "1px solid var(--theme-elevation-100)",
                          }}
                        >
                          {row.who}
                        </td>
                        <td
                          style={{
                            padding: "0.75rem 1rem",
                            borderBottom: "1px solid var(--theme-elevation-100)",
                          }}
                        >
                          {row.visible ? (
                            <Eye
                              style={{
                                width: "1rem",
                                height: "1rem",
                                color: "var(--theme-success-700)",
                              }}
                            />
                          ) : (
                            <EyeOff
                              style={{
                                width: "1rem",
                                height: "1rem",
                                color: "var(--theme-elevation-400)",
                              }}
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Note type="success">
                <strong>Typical flow for Editors:</strong> Write content → Save as Draft → Polish →
                Submit for Review → Admin publishes. If the Admin requests changes, the status
                returns to <StatusBadge label="DRAFT" tone="gray" /> for you to fix and re-submit.
              </Note>
            </DocSection>

            {/* Articles & Videos */}
            <DocSection
              id="content"
              icon={<BookOpen style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Articles & Videos (Content)"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                <strong>Content</strong> is the core of TerraLearn. Each item is an environmental
                education story — either a <strong>video</strong> or a rich-text{" "}
                <strong>article</strong> — that appears on the public Explore page at{" "}
                <code
                  style={{
                    background: "var(--theme-elevation-100)",
                    padding: "0 0.3rem",
                    borderRadius: "0.25rem",
                  }}
                >
                  /explore
                </code>
                .
              </p>
              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Creating a new content item
                </h3>
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: "1.5rem",
                    fontSize: "0.9375rem",
                    color: "var(--theme-elevation-700)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <li>
                    Go to <strong>Content</strong> in the sidebar → click{" "}
                    <strong>Create New</strong>.
                  </li>
                  <li>
                    Choose the <strong>Type</strong>: <em>Video</em> or <em>Article</em>.
                  </li>
                  <li>Fill in all required fields (see descriptions below).</li>
                  <li>
                    Assign one or more <strong>Topics</strong> so it appears in topic filters on the
                    Explore page.
                  </li>
                  <li>
                    Upload or select a <strong>Cover Image</strong> from the Media Library.
                  </li>
                  <li>
                    For a Video type: link or upload the Mux video (see{" "}
                    <a href="#videos" style={{ color: "var(--theme-success-700)" }}>
                      Uploading Videos
                    </a>
                    ).
                  </li>
                  <li>
                    For an Article type: write the body in the rich text editor. Use headings,
                    bullets, and bold for readability.
                  </li>
                  <li>
                    Click <strong>Save Draft</strong> to save and continue later, or change the
                    status to <strong>Ready for Review</strong> when finished.
                  </li>
                  <li>An Admin will review, preview, and publish it.</li>
                </ol>
              </div>
              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Field descriptions
                </h3>
                <div style={{ display: "grid", gap: "0.625rem" }}>
                  <Field name="Title" required>
                    The headline. Make it specific and engaging.{" "}
                    <em>
                      Example: &quot;Why Climate Change Affects Nigerian Farmers First&quot;.
                    </em>{" "}
                    Avoid vague titles like &quot;Climate Story&quot;.
                  </Field>
                  <Field name="Type" required>
                    Choose <strong>Video</strong> for video-first content or{" "}
                    <strong>Article</strong> for written stories. This controls which fields appear
                    below.
                  </Field>
                  <Field name="URL Slug" required>
                    Lowercase, hyphens only. Auto-generated from the title — only edit if needed.{" "}
                    <em>
                      Example:{" "}
                      <code
                        style={{
                          background: "var(--theme-elevation-100)",
                          padding: "0 0.25rem",
                          borderRadius: "0.2rem",
                        }}
                      >
                        why-climate-affects-farmers
                      </code>{" "}
                      →{" "}
                      <code
                        style={{
                          background: "var(--theme-elevation-100)",
                          padding: "0 0.25rem",
                          borderRadius: "0.2rem",
                        }}
                      >
                        /explore/why-climate-affects-farmers
                      </code>
                    </em>
                    . <strong>Never change a slug after publishing.</strong>
                  </Field>
                  <Field name="Excerpt">
                    1–2 sentences (under 160 characters) shown on content cards. Think of it like a
                    newspaper sub-headline — it should make a visitor want to click.
                  </Field>
                  <Field name="Cover Image">
                    Select from the Media Library. Recommended ratio:{" "}
                    <strong>16:9 (1280×720 px)</strong>. This image is shown on content cards and
                    at the top of the detail page.
                  </Field>
                  <Field name="Topics">
                    Assign one or more topics (e.g. <em>Climate Change</em>,{" "}
                    <em>Biodiversity</em>). Topics power the filter tabs on the Explore page —
                    always assign at least one.
                  </Field>
                  <Field name="Age Range (Min / Max)">
                    The intended age range. TerraLearn primarily serves ages 5–17.{" "}
                    <em>Example: Min 8, Max 12 for primary-school content.</em> Leave blank if
                    suitable for all ages.
                  </Field>
                  <Field name="Featured">
                    Tick this to feature this item on the home page and at the top of Explore. Keep
                    featured items to <strong>2–4 at a time</strong> for maximum impact.
                  </Field>
                  <Field name="Article Format">
                    For Article type only. Choose: <em>Explainer</em>, <em>How-To</em>,{" "}
                    <em>Guide</em>, <em>Story</em>, or <em>News</em>. This controls the label shown
                    on content cards.
                  </Field>
                  <Field name="SEO Title">
                    Title shown in Google results and browser tabs. Blank = uses content Title.{" "}
                    <strong>Max 60 characters.</strong>
                  </Field>
                  <Field name="SEO Description">
                    Snippet shown under your title in Google. Blank = uses Excerpt.{" "}
                    <strong>Max 160 characters.</strong>
                  </Field>
                </div>
              </div>
              <Note type="info">
                After publishing, the Explore page and the individual content detail page refresh
                automatically. No extra steps needed.
              </Note>
            </DocSection>

            {/* Videos — Mux */}
            <DocSection
              id="videos"
              icon={<Video style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Uploading Videos (Mux)"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                TerraLearn uses <strong>Mux</strong> to host and stream videos. Video files are
                uploaded directly from your browser to Mux — they never pass through TerraLearn&apos;s
                servers. YouTube links are also supported for external content.
              </p>

              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Uploading a Mux video file
                </h3>
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: "1.5rem",
                    fontSize: "0.9375rem",
                    color: "var(--theme-elevation-700)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <li>
                    Create or edit a Content item of type <strong>Video</strong>.
                  </li>
                  <li>
                    In the <strong>Video Source</strong> field, choose <em>Mux Upload</em>.
                  </li>
                  <li>
                    Click <strong>Upload Video</strong>. A direct upload connection to Mux is
                    initialised automatically.
                  </li>
                  <li>
                    Select your file. Mux accepts <strong>MP4, MOV, MKV</strong>, and most standard
                    formats. Recommended max: 4 GB.
                  </li>
                  <li>
                    Wait for the bar to complete. <strong>Do not close the tab</strong> during
                    upload.
                  </li>
                  <li>
                    Status shows <StatusBadge label="PROCESSING" tone="yellow" /> — Mux typically
                    finishes in <strong>2–5 minutes</strong>.
                  </li>
                  <li>
                    Once <StatusBadge label="READY" tone="green" />, the video is linked
                    automatically. Save the content item.
                  </li>
                </ol>
              </div>

              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Adding a YouTube video
                </h3>
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: "1.5rem",
                    fontSize: "0.9375rem",
                    color: "var(--theme-elevation-700)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <li>
                    Create or edit a Content item of type <strong>Video</strong>.
                  </li>
                  <li>
                    In <strong>Video Source</strong>, choose <em>YouTube</em>.
                  </li>
                  <li>
                    Paste the full YouTube URL (regular videos and Shorts are both supported).
                  </li>
                  <li>The CMS validates the URL and auto-fetches the title and thumbnail.</li>
                  <li>Review the title and description, then save.</li>
                </ol>
              </div>

              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Video statuses explained
                </h3>
                <div style={{ display: "grid", gap: "0.5rem" }}>
                  {(
                    [
                      {
                        label: "WAITING",
                        tone: "gray",
                        desc: "Video source chosen but no file uploaded yet.",
                      },
                      {
                        label: "PREPARING",
                        tone: "yellow",
                        desc: "Upload URL is being requested from Mux.",
                      },
                      {
                        label: "UPLOADING",
                        tone: "yellow",
                        desc: "File is transferring to Mux from your browser.",
                      },
                      {
                        label: "PROCESSING",
                        tone: "yellow",
                        desc: "Mux is encoding your video. Wait 2–5 minutes.",
                      },
                      {
                        label: "READY",
                        tone: "green",
                        desc: "Video is ready to stream. Content item can be published.",
                      },
                      {
                        label: "ERRORED",
                        tone: "red",
                        desc: "Something went wrong. Try uploading again or contact a developer.",
                      },
                    ] as const
                  ).map(({ label, tone, desc }) => (
                    <div
                      key={label}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "0.875rem",
                        padding: "0.75rem 1rem",
                        borderRadius: "0.5rem",
                        background: "var(--theme-elevation-50)",
                        border: "1px solid var(--theme-elevation-100)",
                      }}
                    >
                      <span style={{ minWidth: "7.5rem" }}>
                        <StatusBadge label={label} tone={tone} />
                      </span>
                      <span
                        style={{ fontSize: "0.875rem", color: "var(--theme-elevation-700)" }}
                      >
                        {desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Note type="warning">
                <strong>Do not delete a Video record</strong> if a published Content item uses it —
                the video will stop playing on the public site. Archive the Content item first, then
                remove the video.
              </Note>
            </DocSection>

            {/* Topics */}
            <DocSection
              id="topics"
              icon={<FolderTree style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Topics"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Topics are subject-area tags that visitors use to filter content on the Explore page.
                Examples: <em>Climate Change</em>, <em>Biodiversity</em>,{" "}
                <em>Water &amp; Sanitation</em>, <em>Food Systems</em>.
              </p>
              <div style={{ display: "grid", gap: "0.625rem" }}>
                <Field name="Topic Name" required>
                  Short and clear — 2–3 words maximum.{" "}
                  <em>Examples: &quot;Climate Change&quot;, &quot;Air Quality&quot;.</em>
                </Field>
                <Field name="URL Slug" required>
                  Lowercase, hyphens only. Used in filter URLs:{" "}
                  <code
                    style={{
                      background: "var(--theme-elevation-100)",
                      padding: "0 0.3rem",
                      borderRadius: "0.25rem",
                    }}
                  >
                    /explore?topic=climate-change
                  </code>
                  . <strong>Do not change after the topic is in use</strong> — it will break
                  existing filter links.
                </Field>
                <Field name="Description">
                  1–2 sentences describing what this topic covers. Shown when visitors filter by
                  topic on the Explore page.
                </Field>
                <Field name="Cover Image">
                  Represents this topic on topic cards. Select from the Media Library. Recommended:
                  square or 16:9.
                </Field>
                <Field name="Sort Order">
                  Controls display order. Lower numbers appear first. Use multiples of 10 (10, 20,
                  30…) to leave room for reordering later.
                </Field>
              </div>
              <Note type="info">
                After creating a topic, assign it to content items via each item&apos;s{" "}
                <strong>Topics</strong> field. One content item can have multiple topics.
              </Note>
            </DocSection>

            {/* Pages */}
            <DocSection
              id="pages"
              icon={<LayoutTemplate style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Pages & Blocks"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Permanent public pages (About, Explore, Schools &amp; Partners, etc.) are managed
                through the <strong>Pages</strong> collection. Each page is built from an approved
                set of <strong>blocks</strong> — structured sections with fixed fields. You cannot
                inject arbitrary HTML or CSS.
              </p>

              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  How to edit a page
                </h3>
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: "1.5rem",
                    fontSize: "0.9375rem",
                    color: "var(--theme-elevation-700)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <li>
                    Go to <strong>Pages</strong> in the sidebar → click the page you want to edit.
                  </li>
                  <li>
                    Each page has a <strong>Sections</strong> field containing blocks. Click a block
                    to expand it.
                  </li>
                  <li>Edit the copy, select media, or update CTAs within the block&apos;s fields.</li>
                  <li>
                    To add a new block, click <strong>Add Block</strong> at the bottom of Sections
                    and choose a block type.
                  </li>
                  <li>To reorder blocks, drag the handle on the left of each block.</li>
                  <li>
                    Save as Draft, then change status to <strong>Ready for Review</strong> when
                    done.
                  </li>
                  <li>An Admin will preview and publish the page.</li>
                </ol>
              </div>

              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Available block types
                </h3>
                <div style={{ display: "grid", gap: "0.5rem" }}>
                  {[
                    ["HERO", "Full-width hero with headline, subtext, and CTA button. Used at the top of most pages."],
                    ["FEATURED_VIDEO", "Highlights a single published video. Link a video from the Content collection."],
                    ["FEATURED_CONTENT", "Curated grid of content cards. Select up to 6 Content items."],
                    ["TOPIC_GRID", "Displays all published Topics as filter cards. No manual selection needed."],
                    ["TEXT_MEDIA", "Side-by-side text and image section. Configurable: text left or right."],
                    ["WHY_TERRALEARN", "Fixed benefit strip. Edit the headline and bullet benefits only."],
                    ["COMING_SOON", "Teaser panel for upcoming courses. Links to the Courses waitlist form."],
                    ["SCHOOLS_PARTNERS", "Logos and partnership information for schools and NGOs."],
                    ["NEWSLETTER_CTA", "Newsletter sign-up call-to-action. Email is handled by the system."],
                    ["CTA", "Standalone call-to-action panel with headline, body text, and button."],
                  ].map(([name, desc]) => (
                    <div
                      key={name}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "0.875rem",
                        padding: "0.75rem 1rem",
                        borderRadius: "0.5rem",
                        border: "1px solid var(--theme-elevation-100)",
                        background: "var(--theme-elevation-0)",
                      }}
                    >
                      <code
                        style={{
                          fontSize: "0.75rem",
                          fontFamily: "var(--font-mono, monospace)",
                          fontWeight: 600,
                          color: "var(--theme-success-700)",
                          background:
                            "color-mix(in oklch, var(--theme-success-700) 10%, transparent)",
                          padding: "0.125rem 0.5rem",
                          borderRadius: "0.25rem",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        {name}
                      </code>
                      <span
                        style={{ fontSize: "0.875rem", color: "var(--theme-elevation-700)" }}
                      >
                        {desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <Note type="warning">
                The CMS does <strong>not</strong> allow free-form HTML in page blocks. If you need a
                new type of section that no existing block supports, contact a developer to add it.
              </Note>
            </DocSection>

            {/* Programs */}
            <DocSection
              id="programs"
              icon={<GraduationCap style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Courses & Programs"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                The <strong>Programs</strong> collection manages course announcements, campaigns, and
                events. In V1 these are <em>Coming Soon</em> only — visitors can join a waitlist but
                cannot enrol. No payment or enrolment features are active yet.
              </p>
              <div style={{ display: "grid", gap: "0.625rem" }}>
                <Field name="Title" required>
                  The name of the course, event, or campaign.
                </Field>
                <Field name="Type" required>
                  Choose: <em>Course</em>, <em>Event</em>, <em>Campaign</em>, or{" "}
                  <em>Announcement</em>. Controls how the item is presented publicly.
                </Field>
                <Field name="Description">
                  1–3 paragraphs describing what this program covers and who it&apos;s for.
                </Field>
                <Field name="Target Audience">
                  Brief description of who should attend or sign up.{" "}
                  <em>Example: &quot;Secondary school students aged 13–17&quot;.</em>
                </Field>
                <Field name="Launch Text">
                  Short teaser shown on the Coming Soon page.{" "}
                  <em>Example: &quot;Launching January 2026&quot;.</em>
                </Field>
                <Field name="Starts At / Ends At">
                  Enter dates in <strong>Africa/Lagos timezone</strong>. The public site formats
                  dates in Lagos time automatically. Leave blank if dates are not yet confirmed.
                </Field>
                <Field name="CTA Label / CTA URL">
                  The button text and link on the program card.{" "}
                  <em>Example: &quot;Join the Waitlist&quot;.</em>
                </Field>
                <Field name="Flyer / Image">
                  Upload a promotional image or flyer from the Media Library.
                </Field>
                <Field name="Published">
                  Toggle on to make this program appear on the public Courses page. Toggle off to
                  hide it without deleting.
                </Field>
              </div>
              <Note type="info">
                Payment and course enrolment are planned for a future release. For now, Programs only
                create Coming Soon announcements and collect waitlist emails.
              </Note>
            </DocSection>

            {/* Media */}
            <DocSection
              id="media"
              icon={<ImageIcon style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Media Library"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                The Media Library stores all <strong>images, PDFs, and documents</strong> used across
                the CMS. Video files do <em>not</em> belong here — upload those through a Content
                item&apos;s video field.
              </p>

              <div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Uploading a new file
                </h3>
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: "1.5rem",
                    fontSize: "0.9375rem",
                    color: "var(--theme-elevation-700)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <li>
                    Go to <strong>Media</strong> in the sidebar → click <strong>Create New</strong>.
                  </li>
                  <li>
                    Click the upload area and select your file (JPG, PNG, WebP, SVG, PDF). Maximum
                    size: 10 MB for images, 50 MB for PDFs.
                  </li>
                  <li>
                    Enter descriptive <strong>Alt Text</strong> (required for images).
                  </li>
                  <li>
                    Click <strong>Save</strong>. The file is stored in Cloudflare R2 and immediately
                    available.
                  </li>
                </ol>
              </div>

              <div style={{ display: "grid", gap: "0.625rem" }}>
                <Field name="Alt Text" required>
                  Describe what the image shows — written for someone who cannot see it.{" "}
                  <em>
                    Good: &quot;Two children planting trees in a Lagos community garden.&quot;
                  </em>{" "}
                  <em>Bad: &quot;image1&quot; or &quot;photo&quot;.</em>
                </Field>
                <Field name="Filename">
                  Set from your uploaded file. Rename it before uploading if the filename is generic.{" "}
                  <em>Example: IMG_0042.jpg → terralearn-team-2025.jpg.</em>
                </Field>
              </div>
              <Note type="info">
                Reuse existing images where possible — search the library before uploading a
                duplicate. Uploading the same image twice wastes storage and makes the library harder
                to maintain.
              </Note>
            </DocSection>

            {/* Team */}
            <DocSection
              id="team"
              icon={<UserCircle style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Team Profiles"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Team profiles appear on the public About page. Each profile represents a staff
                member, advisor, or key contributor.
              </p>
              <div style={{ display: "grid", gap: "0.625rem" }}>
                <Field name="Name" required>
                  Full name as it should appear publicly.
                </Field>
                <Field name="Role Title" required>
                  Job title or role.{" "}
                  <em>Example: &quot;Founder &amp; Executive Director&quot;.</em>
                </Field>
                <Field name="Bio">
                  2–4 sentences in third-person. Focus on their contribution to TerraLearn and
                  relevant background.
                </Field>
                <Field name="Photo">
                  Select a portrait photo from the Media Library. Recommended:{" "}
                  <strong>square, 400×400 px minimum</strong>. Always include descriptive alt text
                  on the media record.
                </Field>
                <Field name="Social URL">
                  Optional link to their LinkedIn, Twitter/X, or personal website.
                </Field>
                <Field name="Sort Order">
                  Controls display order on the About page. Lower numbers appear first.
                </Field>
                <Field name="Published">
                  Toggle on to display this profile publicly. Toggle off to hide without deleting.
                </Field>
              </div>
              <Note type="warning">
                <strong>Youth data rule:</strong> Never add a profile for a person under 18. Team
                profiles are for staff and adult collaborators only. Do not publish a child&apos;s
                name, photo, or any identifying information here.
              </Note>
            </DocSection>

            {/* Subscribers */}
            <DocSection
              id="subscribers"
              icon={<Mail style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Subscribers"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Subscribers are people who signed up for the TerraLearn newsletter through the public
                website. This list is <strong>read-only</strong> in the CMS.
              </p>
              <div style={{ display: "grid", gap: "0.625rem" }}>
                <Field name="Email">The subscriber&apos;s email address.</Field>
                <Field name="Status">
                  <em>Active</em> = subscribed. <em>Unsubscribed</em> = opted out. Never email an
                  unsubscribed address.
                </Field>
                <Field name="Source">
                  Where the subscription came from (e.g. <em>website footer</em>,{" "}
                  <em>courses page</em>).
                </Field>
              </div>
              <Note type="warning">
                Subscriber data is personal information. Do not export the list, share it externally,
                or use it for anything other than TerraLearn newsletters. Follow NDPR rules.
              </Note>
            </DocSection>

            {/* Inquiries */}
            <DocSection
              id="inquiries"
              icon={<Megaphone style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Inquiries"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Inquiries are messages submitted via the public Contact page. They are stored here for
                the team to review; replies happen outside the CMS via email.
              </p>
              <div style={{ display: "grid", gap: "0.625rem" }}>
                <Field name="Status">
                  Mark inquiries as <em>New</em>, <em>In Progress</em>, or <em>Resolved</em> to
                  track responses. New inquiries trigger an Admin notification email automatically.
                </Field>
                <Field name="Category">
                  Category chosen by the sender: <em>General</em>, <em>Partnership</em>,{" "}
                  <em>Schools</em>, <em>Media</em>, or <em>Other</em>.
                </Field>
                <Field name="Name / Email / Organisation / Message">
                  Submitted by the visitor. Do not alter the message content.
                </Field>
              </div>
              <Note type="info">
                Always reply within <strong>3 working days</strong>. After replying, update the
                status to <em>In Progress</em> or <em>Resolved</em> so the team knows it has been
                handled.
              </Note>
            </DocSection>

            {/* Audit Log */}
            <DocSection
              id="audit-log"
              icon={<Activity style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="Audit Log"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                The Audit Log is a <strong>read-only</strong>, permanent record of important CMS
                actions — content published, users created, roles changed, and more. Accessible to{" "}
                <strong>Admins only</strong>.
              </p>
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Each log entry shows:
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "1.5rem",
                  fontSize: "0.9375rem",
                  color: "var(--theme-elevation-700)",
                  display: "grid",
                  gap: "0.375rem",
                }}
              >
                <li>
                  <strong>Timestamp</strong> — Exact date and time of the action.
                </li>
                <li>
                  <strong>Actor</strong> — The name of the user who performed the action.
                </li>
                <li>
                  <strong>Action</strong> — What was done (e.g.{" "}
                  <code
                    style={{
                      background: "var(--theme-elevation-100)",
                      padding: "0 0.25rem",
                      borderRadius: "0.2rem",
                    }}
                  >
                    content.published
                  </code>
                  ,{" "}
                  <code
                    style={{
                      background: "var(--theme-elevation-100)",
                      padding: "0 0.25rem",
                      borderRadius: "0.2rem",
                    }}
                  >
                    user.created
                  </code>
                  ).
                </li>
                <li>
                  <strong>Entity</strong> — The type and human-readable name of the changed record.
                </li>
                <li>
                  <strong>Metadata</strong> — Safe supplementary details. Never contains message
                  bodies or credentials.
                </li>
              </ul>
              <Note type="info">
                The Audit Log cannot be edited or deleted — it is tamper-proof. Use it to investigate
                unexpected changes or to understand who approved a piece of content.
              </Note>
            </DocSection>

            {/* SEO */}
            <DocSection
              id="seo-guide"
              icon={<Globe style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="SEO Quick Guide"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                Good SEO means TerraLearn appears in Google when young Nigerians search for
                environmental education. Here are the key rules:
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))",
                  gap: "1rem",
                }}
              >
                <div
                  style={{
                    border: "1px solid var(--theme-elevation-150)",
                    borderRadius: "0.5rem",
                    padding: "1rem",
                    background: "var(--theme-elevation-0)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "var(--theme-elevation-600)",
                    }}
                  >
                    SEO Title
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.25rem",
                      fontSize: "0.875rem",
                      color: "var(--theme-elevation-700)",
                      display: "grid",
                      gap: "0.25rem",
                    }}
                  >
                    <li>
                      Maximum <strong>60 characters</strong>
                    </li>
                    <li>Include the main keyword near the start</li>
                    <li>
                      Format: <em>Topic | TerraLearn</em>
                    </li>
                    <li>
                      <em>&quot;Climate Change for Kids | TerraLearn&quot;</em>
                    </li>
                  </ul>
                </div>
                <div
                  style={{
                    border: "1px solid var(--theme-elevation-150)",
                    borderRadius: "0.5rem",
                    padding: "1rem",
                    background: "var(--theme-elevation-0)",
                    display: "grid",
                    gap: "0.5rem",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "var(--theme-elevation-600)",
                    }}
                  >
                    SEO Description
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.25rem",
                      fontSize: "0.875rem",
                      color: "var(--theme-elevation-700)",
                      display: "grid",
                      gap: "0.25rem",
                    }}
                  >
                    <li>
                      Maximum <strong>160 characters</strong>
                    </li>
                    <li>Summarise what makes this content unique</li>
                    <li>Include a gentle call-to-action</li>
                    <li>
                      <em>
                        &quot;Discover how climate change affects Nigerian communities in this story
                        for children aged 8–14.&quot;
                      </em>
                    </li>
                  </ul>
                </div>
              </div>
              <Note type="info">
                If you leave SEO fields blank, the system automatically uses the content{" "}
                <strong>Title</strong> and <strong>Excerpt</strong>. This is fine for most content —
                only override when you want a specifically different Google appearance.
              </Note>
            </DocSection>

            {/* Slug guide */}
            <DocSection
              id="slug-guide"
              icon={<FileText style={{ width: "1.125rem", height: "1.125rem" }} />}
              title="URL Slug Rules"
            >
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}>
                A URL slug is the part of a web address that identifies a specific page. In{" "}
                <code
                  style={{
                    background: "var(--theme-elevation-100)",
                    padding: "0 0.3rem",
                    borderRadius: "0.25rem",
                  }}
                >
                  /explore/why-climate-matters
                </code>
                , the slug is{" "}
                <code
                  style={{
                    background: "var(--theme-elevation-100)",
                    padding: "0 0.3rem",
                    borderRadius: "0.25rem",
                  }}
                >
                  why-climate-matters
                </code>
                .
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))",
                  gap: "1rem",
                }}
              >
                <div
                  style={{
                    border: "1px solid color-mix(in oklch, var(--theme-success-700) 35%, transparent)",
                    borderRadius: "0.5rem",
                    padding: "1rem",
                    background: "color-mix(in oklch, var(--theme-success-700) 8%, transparent)",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 0.5rem",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      color: "var(--theme-success-700)",
                    }}
                  >
                    ✓ Good slugs
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.25rem",
                      fontSize: "0.875rem",
                      color: "var(--theme-elevation-800)",
                      fontFamily: "var(--font-mono, monospace)",
                      display: "grid",
                      gap: "0.25rem",
                    }}
                  >
                    <li>climate-change-nigeria</li>
                    <li>why-trees-matter</li>
                    <li>water-conservation-guide</li>
                    <li>about-terralearn</li>
                  </ul>
                </div>
                <div
                  style={{
                    border: "1px solid color-mix(in oklch, var(--theme-error-700) 35%, transparent)",
                    borderRadius: "0.5rem",
                    padding: "1rem",
                    background: "color-mix(in oklch, var(--theme-error-700) 8%, transparent)",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 0.5rem",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      color: "var(--theme-error-700)",
                    }}
                  >
                    ✗ Bad slugs (avoid)
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.25rem",
                      fontSize: "0.875rem",
                      color: "var(--theme-error-700)",
                      fontFamily: "var(--font-mono, monospace)",
                      display: "grid",
                      gap: "0.25rem",
                    }}
                  >
                    <li>Climate Change Nigeria</li>
                    <li>Why_Trees_Matter</li>
                    <li>water&amp;conservation!</li>
                    <li>ABOUT-TERRALEARN</li>
                  </ul>
                </div>
              </div>
              <div
                style={{ fontSize: "0.9375rem", color: "var(--theme-elevation-700)" }}
              >
                <p
                  style={{
                    margin: "0 0 0.5rem",
                    fontWeight: 600,
                    color: "var(--theme-elevation-900)",
                  }}
                >
                  Rules to follow:
                </p>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: "1.5rem",
                    display: "grid",
                    gap: "0.375rem",
                  }}
                >
                  <li>
                    Only use <strong>lowercase letters</strong>, <strong>numbers</strong>, and{" "}
                    <strong>hyphens</strong> (-)
                  </li>
                  <li>No spaces — use a hyphen instead</li>
                  <li>
                    No special characters: no{" "}
                    <code
                      style={{
                        background: "var(--theme-elevation-100)",
                        padding: "0 0.2rem",
                        borderRadius: "0.2rem",
                      }}
                    >
                      !
                    </code>
                    ,{" "}
                    <code
                      style={{
                        background: "var(--theme-elevation-100)",
                        padding: "0 0.2rem",
                        borderRadius: "0.2rem",
                      }}
                    >
                      @
                    </code>
                    ,{" "}
                    <code
                      style={{
                        background: "var(--theme-elevation-100)",
                        padding: "0 0.2rem",
                        borderRadius: "0.2rem",
                      }}
                    >
                      #
                    </code>
                    ,{" "}
                    <code
                      style={{
                        background: "var(--theme-elevation-100)",
                        padding: "0 0.2rem",
                        borderRadius: "0.2rem",
                      }}
                    >
                      &amp;
                    </code>
                    ,{" "}
                    <code
                      style={{
                        background: "var(--theme-elevation-100)",
                        padding: "0 0.2rem",
                        borderRadius: "0.2rem",
                      }}
                    >
                      ?
                    </code>
                    ,{" "}
                    <code
                      style={{
                        background: "var(--theme-elevation-100)",
                        padding: "0 0.2rem",
                        borderRadius: "0.2rem",
                      }}
                    >
                      /
                    </code>
                  </li>
                  <li>Keep it short but descriptive: 3–6 words is ideal</li>
                  <li>
                    <strong>Never change a slug after publishing</strong> — existing links on social
                    media or indexed by Google will break
                  </li>
                </ul>
              </div>
            </DocSection>

            {/* Footer */}
            <div
              style={{
                borderTop: "1px solid var(--theme-elevation-100)",
                paddingTop: "1.5rem",
                textAlign: "center",
                fontSize: "0.875rem",
                color: "var(--theme-elevation-500)",
              }}
            >
              <p style={{ margin: "0 0 0.5rem" }}>
                TerraLearn CMS Guide — Updated October 2026. For technical issues, contact your
                system administrator.
              </p>
              <Link
                href="/admin"
                style={{ color: "var(--theme-success-700)", fontWeight: 600 }}
              >
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </article>
    </Gutter>
  );
}