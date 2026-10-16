"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveContentAction } from "@/app/(admin)/_legacy/admin/content/actions";
import { type ContentInput } from "@/lib/validations/content";
import { MediaPicker } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2Icon,
  CheckCircle2Icon,
  AlertCircleIcon,
  SparklesIcon,
} from "lucide-react";
import type { ContentType, ContentStatus, ArticleFormat } from "@prisma/client";

export interface ContentFormProps {
  initialData?: Partial<ContentInput> & {
    id?: string;
    coverMediaId?: string | null;
    authorId?: string | null;
    cover?: { url: string; altText: string | null } | null;
  };
  contentId?: string;
  availableTopics?: Array<{ id: string; name: string }>;
  availableAuthors?: Array<{ id: string; name: string; roleTitle: string | null }>;
}

export function ContentForm({
  initialData,
  contentId,
  availableTopics = [],
  availableAuthors = [],
}: ContentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Controlled states
  const [type, setType] = useState<ContentType>((initialData?.type as ContentType) || "VIDEO");
  const [articleFormat, setArticleFormat] = useState<ArticleFormat | "">(
    (initialData?.articleFormat as ArticleFormat) || ""
  );
  const [coverMediaId, setCoverMediaId] = useState<string | null>(
    initialData?.coverMediaId || null
  );
  const [authorId, setAuthorId] = useState<string>(initialData?.authorId || "");
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(
    initialData?.topicIds || []
  );
  const [featured, setFeatured] = useState<boolean>(initialData?.featured || false);

  // Auto-slug tracking
  const [slugTouched, setSlugTouched] = useState(!!initialData?.slug);
  const [slugVal, setSlugVal] = useState(initialData?.slug || "");
  const [seoTitleTouched, setSeoTitleTouched] = useState(!!initialData?.seoTitle);
  const [seoDescTouched, setSeoDescTouched] = useState(!!initialData?.seoDescription);

  const handleTopicToggle = (topicId: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>,
    overrideStatus?: ContentStatus
  ) => {
    e.preventDefault();
    setLoading(true);
    setLoadingAction(overrideStatus || "DRAFT");
    setGeneralError(null);
    setFieldErrors({});

    const form = document.getElementById("content-form") as HTMLFormElement;
    const formData = new FormData(form);

    const payload: ContentInput = {
      type,
      title: (formData.get("title") as string)?.trim() || "",
      slug: slugVal.trim(),
      status: overrideStatus || (formData.get("status") as ContentStatus) || "DRAFT",
      featured,
      articleFormat: type === "ARTICLE" && articleFormat ? (articleFormat as ArticleFormat) : null,
      excerpt: (formData.get("excerpt") as string)?.trim() || null,
      description: (formData.get("description") as string)?.trim() || null,
      coverMediaId,
      authorId: authorId || null,
      topicIds: selectedTopicIds,
      ageMin: formData.get("ageMin") ? parseInt(formData.get("ageMin") as string, 10) : null,
      transcript: null,
      captionsUrl: null,
      seoTitle: (formData.get("seoTitle") as string)?.trim() || null,
      seoDescription: (formData.get("seoDescription") as string)?.trim() || null,
    };

    const res = await saveContentAction(payload, contentId);

    if (!res.ok) {
      setGeneralError(res.error.message);
      if (res.error.fieldErrors) {
        setFieldErrors(res.error.fieldErrors);
      }
      toast.error("Failed to save content", {
        description: res.error.message,
      });
      setLoading(false);
      setLoadingAction(null);
    } else {
      toast.success("Content saved successfully");
      router.push("/admin/content");
      router.refresh();
    }
  };

  return (
    <form id="content-form" onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      {generalError && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircleIcon className="h-5 w-5 shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content Fields */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-surface rounded-xl border border-line p-5 sm:p-6 shadow-xs space-y-5">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-3">
              Basic Information
            </h2>

            {/* Content Type Selector */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-ink">Content Type</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    value="VIDEO"
                    checked={type === "VIDEO"}
                    onChange={() => setType("VIDEO")}
                    className="text-green focus:ring-green"
                  />
                  <span>Video</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    value="ARTICLE"
                    checked={type === "ARTICLE"}
                    onChange={() => setType("ARTICLE")}
                    className="text-green focus:ring-green"
                  />
                  <span>Article</span>
                </label>
              </div>
            </div>

            {/* Article Format (conditional) */}
            {type === "ARTICLE" && (
              <div className="space-y-1.5">
                <Label htmlFor="articleFormat" className="text-sm font-medium text-ink">
                  Article Format
                </Label>
                <select
                  id="articleFormat"
                  value={articleFormat}
                  onChange={(e) => setArticleFormat(e.target.value as ArticleFormat)}
                  className="w-full h-9 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <option value="">Select format...</option>
                  <option value="EXPLAINER">Explainer</option>
                  <option value="HOW_TO">How-To</option>
                  <option value="GUIDE">Guide</option>
                  <option value="STORY">Story</option>
                  <option value="NEWS">News</option>
                </select>
                {fieldErrors.articleFormat && (
                  <p className="text-xs text-destructive">{fieldErrors.articleFormat[0]}</p>
                )}
              </div>
            )}

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title" className="text-sm font-medium text-ink">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                type="text"
                name="title"
                id="title"
                defaultValue={initialData?.title}
                required
                placeholder="e.g. Why Clean Water Matters for Nigeria's Future"
                className="bg-surface"
                onChange={(e) => {
                  const val = e.target.value;
                  if (!slugTouched) {
                    const generated = val
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)+/g, "");
                    setSlugVal(generated);
                  }
                  if (!seoTitleTouched) {
                    const seoInput = document.getElementById("seoTitle") as HTMLInputElement;
                    if (seoInput) seoInput.value = val;
                  }
                }}
              />
              {fieldErrors.title && (
                <p className="text-xs text-destructive">{fieldErrors.title[0]}</p>
              )}
              <p className="text-xs text-muted">
                Clear, engaging title representing the content.
              </p>
            </div>

            {/* Slug */}
            <div className="space-y-1.5">
              <Label htmlFor="slug" className="text-sm font-medium text-ink">
                URL Slug <span className="text-destructive">*</span>
              </Label>
              <Input
                type="text"
                name="slug"
                id="slug"
                value={slugVal}
                required
                placeholder="e.g. why-clean-water-matters"
                className="bg-surface font-mono text-xs"
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlugVal(e.target.value);
                }}
              />
              {fieldErrors.slug && (
                <p className="text-xs text-destructive">{fieldErrors.slug[0]}</p>
              )}
              <p className="text-xs text-muted">
                Lowercase letters, numbers, and hyphens only. Becomes <code>/explore/{slugVal || "slug"}</code>.
              </p>
            </div>

            {/* Excerpt */}
            <div className="space-y-1.5">
              <Label htmlFor="excerpt" className="text-sm font-medium text-ink">
                Excerpt <span className="text-xs font-normal text-muted">(Short Summary)</span>
              </Label>
              <textarea
                name="excerpt"
                id="excerpt"
                defaultValue={initialData?.excerpt || ""}
                rows={3}
                placeholder="A compelling 1–2 sentence summary shown on exploration cards..."
                className="w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                onChange={(e) => {
                  if (!seoDescTouched) {
                    const seoDescInput = document.getElementById("seoDescription") as HTMLTextAreaElement;
                    if (seoDescInput) seoDescInput.value = e.target.value.slice(0, 160);
                  }
                }}
              />
              {fieldErrors.excerpt && (
                <p className="text-xs text-destructive">{fieldErrors.excerpt[0]}</p>
              )}
            </div>

            {/* Full Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-sm font-medium text-ink">
                Full Description
              </Label>
              <textarea
                name="description"
                id="description"
                defaultValue={initialData?.description || ""}
                rows={6}
                placeholder="Detailed summary or overview of the topic and what young learners will discover..."
                className="w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              />
              {fieldErrors.description && (
                <p className="text-xs text-destructive">{fieldErrors.description[0]}</p>
              )}
            </div>
          </div>

          {/* Cover Media Section */}
          <div className="bg-surface rounded-xl border border-line p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-3">
              Cover Image
            </h2>
            <p className="text-xs text-muted">
              Select or upload a high-quality cover photo from the Media Library. Required for articles and recommended for videos without YouTube auto-thumbnails.
            </p>
            <MediaPicker
              value={coverMediaId}
              onChange={(media) => setCoverMediaId(media?.id || null)}
              buttonLabel="Choose Cover Image"
              modalTitle="Select Content Cover"
            />
          </div>

          {/* Topics & Categorization */}
          <div className="bg-surface rounded-xl border border-line p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-3">
              Topics
            </h2>
            {availableTopics.length === 0 ? (
              <p className="text-xs text-muted">No topics created yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableTopics.map((topic) => {
                  const isChecked = selectedTopicIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleTopicToggle(topic.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        isChecked
                          ? "bg-green text-white"
                          : "bg-surface-muted text-ink border border-line hover:border-border"
                      }`}
                    >
                      {isChecked && <CheckCircle2Icon className="h-3 w-3" />}
                      {topic.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          {/* Publishing Card */}
          <div className="bg-surface rounded-xl border border-line p-5 shadow-xs space-y-4">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-3">
              Publishing
            </h2>

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">Current status:</span>
              <Badge variant={initialData?.status === "PUBLISHED" ? "success" : "secondary"}>
                {initialData?.status || "NEW"}
              </Badge>
            </div>

            {/* Featured toggle */}
            <div className="flex items-start gap-2.5 pt-2">
              <input
                type="checkbox"
                id="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="mt-0.5 rounded text-green focus:ring-green"
              />
              <div>
                <Label htmlFor="featured" className="text-sm font-medium text-ink cursor-pointer">
                  Featured Content
                </Label>
                <p className="text-xs text-muted">
                  Spotlighted on the Home and Explore showcases.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-col gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={(e) => handleSubmit(e, "DRAFT")}
                disabled={loading}
                className="w-full justify-center"
              >
                {loading && loadingAction === "DRAFT" ? (
                  <>
                    <Loader2Icon className="h-4 w-4 animate-spin text-muted" />
                    Saving...
                  </>
                ) : (
                  "Save as Draft"
                )}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={(e) => handleSubmit(e, "READY_FOR_REVIEW")}
                disabled={loading}
                className="w-full justify-center"
              >
                {loading && loadingAction === "READY_FOR_REVIEW" ? (
                  <>
                    <Loader2Icon className="h-4 w-4 animate-spin text-muted" />
                    Submitting...
                  </>
                ) : (
                  "Submit for Review"
                )}
              </Button>

              <Button
                type="button"
                onClick={(e) => handleSubmit(e, "PUBLISHED")}
                disabled={loading}
                className="w-full justify-center bg-green text-white hover:bg-green/90"
              >
                {loading && loadingAction === "PUBLISHED" ? (
                  <>
                    <Loader2Icon className="h-4 w-4 animate-spin text-white" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-4 w-4" />
                    Publish Now
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Author Assignment */}
          <div className="bg-surface rounded-xl border border-line p-5 shadow-xs space-y-3">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-2">
              Author
            </h2>
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className="w-full h-9 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <option value="">No author assigned</option>
              {availableAuthors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name} {author.roleTitle ? `(${author.roleTitle})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Age Group */}
          <div className="bg-surface rounded-xl border border-line p-5 shadow-xs space-y-3">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-2">
              Target Audience
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="ageMin" className="text-xs text-muted">
                  Min Age
                </Label>
                <Input
                  type="number"
                  name="ageMin"
                  id="ageMin"
                  defaultValue={initialData?.ageMin ?? ""}
                  placeholder="5"
                  min={0}
                  max={100}
                  className="bg-surface"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ageMax" className="text-xs text-muted">
                  Max Age
                </Label>
                <Input
                  type="number"
                  name="ageMax"
                  id="ageMax"
                  defaultValue={initialData?.ageMax ?? ""}
                  placeholder="17"
                  min={0}
                  max={100}
                  className="bg-surface"
                />
              </div>
            </div>
            {fieldErrors.ageMax && (
              <p className="text-xs text-destructive">{fieldErrors.ageMax[0]}</p>
            )}
            <p className="text-xs text-muted">Target age bracket (e.g. 5–17).</p>
          </div>

          {/* SEO Metadata */}
          <div className="bg-surface rounded-xl border border-line p-5 shadow-xs space-y-3">
            <h2 className="text-base font-heading font-semibold text-ink border-b border-line pb-2">
              SEO Metadata
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="seoTitle" className="text-xs text-muted">
                SEO Title (max 60 chars)
              </Label>
              <Input
                type="text"
                name="seoTitle"
                id="seoTitle"
                defaultValue={initialData?.seoTitle || ""}
                placeholder="Defaults to Title"
                maxLength={60}
                className="bg-surface text-xs"
                onChange={() => setSeoTitleTouched(true)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="seoDescription" className="text-xs text-muted">
                SEO Description (max 160 chars)
              </Label>
              <textarea
                name="seoDescription"
                id="seoDescription"
                defaultValue={initialData?.seoDescription || ""}
                rows={3}
                placeholder="Defaults to Excerpt"
                maxLength={160}
                className="w-full rounded-lg border border-line bg-surface p-2.5 text-xs text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                onChange={() => setSeoDescTouched(true)}
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
