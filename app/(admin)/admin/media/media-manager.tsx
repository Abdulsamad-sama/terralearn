"use client";

import { useState, useTransition, useId } from "react";
import Image from "next/image";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  getMediaUploadUrlAction,
  finalizeMediaUploadAction,
  updateMediaAltTextAction,
  deleteMediaAction,
} from "./actions";
import { MEDIA_LIMITS, isAllowedImageMime, isAllowedDocMime } from "@/lib/validations/media";
import type { Media, MediaType } from "@prisma/client";
import {
  UploadCloudIcon,
  SearchIcon,
  FileTextIcon,
  CopyIcon,
  Trash2Icon,
  Edit2Icon,
  ExternalLinkIcon,
  Loader2Icon,
  AlertTriangleIcon,
  ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

interface MediaManagerProps {
  items: Media[];
  total: number;
  page: number;
  totalPages: number;
  currentType?: MediaType;
  currentSearch?: string;
}

export function MediaManager({
  items,
  total,
  page,
  totalPages,
  currentType,
  currentSearch = "",
}: MediaManagerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Dialog states
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editAltItem, setEditAltItem] = useState<Media | null>(null);
  const [deleteItem, setDeleteItem] = useState<Media | null>(null);

  // Upload Form states
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAltText, setUploadAltText] = useState("");
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const uploadFileInputId = useId();

  // Edit Alt Text state
  const [altTextDraft, setAltTextDraft] = useState("");
  const [savingAlt, setSavingAlt] = useState(false);
  const [altError, setAltError] = useState<string | null>(null);

  // Delete state
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Search input state
  const [searchVal, setSearchVal] = useState(currentSearch);

  // Update URL filter helper
  const updateQuery = (updates: { search?: string; type?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());

    if (updates.search !== undefined) {
      if (updates.search.trim()) {
        params.set("search", updates.search.trim());
      } else {
        params.delete("search");
      }
      params.set("page", "1");
    }

    if (updates.type !== undefined) {
      if (updates.type && updates.type !== "ALL") {
        params.set("type", updates.type);
      } else {
        params.delete("type");
      }
      params.set("page", "1");
    }

    if (updates.page !== undefined) {
      params.set("page", updates.page.toString());
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ search: searchVal });
  };

  // Upload handler
  const handleUploadFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) {
      setUploadFile(null);
      setUploadPreview(null);
      return;
    }

    const isImage = file.type.startsWith("image/");
    if (isImage) {
      if (!isAllowedImageMime(file.type)) {
        setUploadError("Only JPEG, PNG, WebP, or GIF images are allowed.");
        return;
      }
      if (file.size > MEDIA_LIMITS.maxImageSizeBytes) {
        setUploadError("Image file cannot exceed 5MB.");
        return;
      }
      setUploadPreview(URL.createObjectURL(file));
    } else {
      if (!isAllowedDocMime(file.type)) {
        setUploadError("Only PDF documents are allowed.");
        return;
      }
      if (file.size > MEDIA_LIMITS.maxDocSizeBytes) {
        setUploadError("Document cannot exceed 10MB.");
        return;
      }
      setUploadPreview(null);
    }

    setUploadFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Please select a file to upload.");
      return;
    }

    const isImage = uploadFile.type.startsWith("image/");
    if (isImage && !uploadAltText.trim()) {
      setUploadError("Alt text is required for images to meet accessibility requirements.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      // 1. Request presigned upload URL
      const urlRes = await getMediaUploadUrlAction({
        filename: uploadFile.name,
        mimeType: uploadFile.type,
        size: uploadFile.size,
      });

      if (!urlRes.ok) {
        setUploadError(urlRes.error.message);
        setUploading(false);
        return;
      }

      const { uploadUrl, storageKey } = urlRes.data;

      // 2. Direct binary upload to Cloudflare R2
      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        body: uploadFile,
        headers: {
          "Content-Type": uploadFile.type,
        },
      });

      if (!putRes.ok) {
        throw new Error("Direct upload to storage bucket failed.");
      }

      // Check dimensions if image
      let width: number | undefined;
      let height: number | undefined;
      if (isImage && uploadPreview) {
        try {
          const img = new window.Image();
          img.src = uploadPreview;
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
          if (img.naturalWidth) width = img.naturalWidth;
          if (img.naturalHeight) height = img.naturalHeight;
        } catch {
          // Continue
        }
      }

      // 3. Finalize upload on server & sniff magic bytes
      const finalRes = await finalizeMediaUploadAction({
        storageKey,
        filename: uploadFile.name,
        mimeType: uploadFile.type,
        size: uploadFile.size,
        altText: isImage ? uploadAltText.trim() : null,
        width,
        height,
      });

      if (!finalRes.ok) {
        setUploadError(finalRes.error.message);
        setUploading(false);
        return;
      }

      toast.success("Media asset uploaded successfully.");
      setUploadOpen(false);
      setUploadFile(null);
      setUploadAltText("");
      setUploadPreview(null);
      router.refresh();
    } catch (err) {
      console.error("[MediaManager] Upload error:", err);
      setUploadError("Upload failed. Please check network connection and retry.");
    } finally {
      setUploading(false);
    }
  };

  // Edit Alt Text handler
  const handleEditAltSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAltItem) return;

    if (editAltItem.type === "IMAGE" && !altTextDraft.trim()) {
      setAltError("Alt text cannot be empty for image assets.");
      return;
    }

    setSavingAlt(true);
    setAltError(null);

    const res = await updateMediaAltTextAction(editAltItem.id, altTextDraft.trim());
    setSavingAlt(false);

    if (res.ok) {
      toast.success("Alt text updated successfully.");
      setEditAltItem(null);
      router.refresh();
    } else {
      setAltError(res.error.message);
    }
  };

  // Delete handler
  const handleDeleteSubmit = async () => {
    if (!deleteItem) return;

    setDeleting(true);
    setDeleteError(null);

    const res = await deleteMediaAction(deleteItem.id);
    setDeleting(false);

    if (res.ok) {
      toast.success("Media asset deleted.");
      setDeleteItem(null);
      router.refresh();
    } else {
      setDeleteError(res.error.message);
    }
  };

  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("Public URL copied to clipboard.");
  };

  return (
    <div className="space-y-6">
      {/* Top Bar: Search, Type Tabs, Upload CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={!currentType ? "default" : "outline"}
            size="sm"
            onClick={() => updateQuery({ type: "ALL" })}
          >
            All Media
          </Button>
          <Button
            type="button"
            variant={currentType === "IMAGE" ? "default" : "outline"}
            size="sm"
            onClick={() => updateQuery({ type: "IMAGE" })}
          >
            Images
          </Button>
          <Button
            type="button"
            variant={currentType === "DOCUMENT" ? "default" : "outline"}
            size="sm"
            onClick={() => updateQuery({ type: "DOCUMENT" })}
          >
            Documents
          </Button>
        </div>

        {/* Search & Upload */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative">
            <SearchIcon className="absolute top-2.5 left-3 h-4 w-4 text-muted" />
            <Input
              type="search"
              placeholder="Search filename or alt text..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-56 pl-9 sm:w-64"
            />
          </form>

          <Button
            type="button"
            onClick={() => {
              setUploadFile(null);
              setUploadAltText("");
              setUploadPreview(null);
              setUploadError(null);
              setUploadOpen(true);
            }}
            className="flex items-center gap-1.5"
          >
            <UploadCloudIcon className="h-4 w-4" />
            <span>Upload Media</span>
          </Button>
        </div>
      </div>

      {/* Grid of media items */}
      {items.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-line bg-surface p-8 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-soft text-green">
            <ImageIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-medium text-ink">No media assets found</h3>
          <p className="mt-1 max-w-sm text-sm text-muted">
            {currentSearch || currentType
              ? "No assets match your search or filter criteria. Try clearing filters."
              : "Upload images or documents to populate your media library."}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setUploadFile(null);
              setUploadAltText("");
              setUploadPreview(null);
              setUploadError(null);
              setUploadOpen(true);
            }}
          >
            Upload First Asset
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs transition-shadow hover:shadow-sm"
            >
              {/* Media Thumbnail */}
              <div className="relative aspect-video w-full bg-soft">
                {item.type === "IMAGE" ? (
                  <Image
                    src={item.url}
                    alt={item.altText || item.filename}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">
                    <FileTextIcon className="h-10 w-10 text-green" />
                  </div>
                )}

                <div className="absolute top-2 left-2">
                  <Badge variant={item.type === "IMAGE" ? "default" : "secondary"}>
                    {item.type}
                  </Badge>
                </div>
              </div>

              {/* Media Info */}
              <div className="flex flex-1 flex-col justify-between p-3">
                <div className="space-y-1">
                  <p className="truncate text-sm font-medium text-ink" title={item.filename}>
                    {item.filename}
                  </p>
                  {item.altText ? (
                    <p className="line-clamp-2 text-xs text-muted" title={item.altText}>
                      Alt: {item.altText}
                    </p>
                  ) : item.type === "IMAGE" ? (
                    <p className="text-xs font-medium text-destructive">
                      Missing alt text
                    </p>
                  ) : null}
                  <div className="flex items-center gap-2 pt-1 text-[11px] text-muted">
                    <span>{formatBytes(item.size)}</span>
                    <span>•</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Copy Public URL"
                      onClick={() => copyUrlToClipboard(item.url)}
                    >
                      <CopyIcon className="h-3.5 w-3.5 text-muted hover:text-ink" />
                    </Button>

                    {item.type === "DOCUMENT" && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-muted/50 hover:text-ink"
                        title="Open Document"
                      >
                        <ExternalLinkIcon className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {item.type === "IMAGE" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Edit Alt Text"
                        onClick={() => {
                          setEditAltItem(item);
                          setAltTextDraft(item.altText || "");
                          setAltError(null);
                        }}
                      >
                        <Edit2Icon className="h-3.5 w-3.5 text-muted hover:text-ink" />
                      </Button>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="Delete Media"
                    onClick={() => {
                      setDeleteItem(item);
                      setDeleteError(null);
                    }}
                    className="hover:text-destructive"
                  >
                    <Trash2Icon className="h-3.5 w-3.5 text-muted hover:text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-line pt-4">
          <p className="text-xs text-muted">
            Showing page {page} of {totalPages} ({total} total assets)
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => updateQuery({ page: page - 1 })}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => updateQuery({ page: page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Media Asset</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleUploadSubmit} className="space-y-4 pt-2">
            {uploadError && (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-soft p-3 text-sm text-destructive">
                <AlertTriangleIcon className="h-4 w-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor={uploadFileInputId}>Choose File</Label>
              <Input
                id={uploadFileInputId}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                onChange={handleUploadFileChange}
                disabled={uploading}
              />
              <p className="text-[11px] text-muted">
                Images (JPEG, PNG, WebP, GIF) max 5MB. Documents (PDF) max 10MB.
              </p>
            </div>

            {uploadPreview && (
              <div className="space-y-1.5">
                <Label>Preview</Label>
                <div className="relative h-40 w-full overflow-hidden rounded-lg border border-line bg-soft">
                  <Image
                    src={uploadPreview}
                    alt="Uploaded preview"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            )}

            {uploadFile?.type.startsWith("image/") && (
              <div className="space-y-1.5">
                <Label htmlFor="upload-alt-field">
                  Alt Text <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="upload-alt-field"
                  type="text"
                  placeholder="Describe this image for screen readers and accessibility"
                  value={uploadAltText}
                  onChange={(e) => setUploadAltText(e.target.value)}
                  disabled={uploading}
                  required
                />
                <p className="text-[11px] text-muted">
                  Required for all images. Explain what is visually depicted.
                </p>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setUploadOpen(false)}
                disabled={uploading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={uploading || !uploadFile}
                className="flex items-center gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2Icon className="h-4 w-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloudIcon className="h-4 w-4" />
                    <span>Upload Asset</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Alt Text Dialog */}
      <Dialog open={Boolean(editAltItem)} onOpenChange={(open) => !open && setEditAltItem(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Image Alt Text</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleEditAltSubmit} className="space-y-4 pt-2">
            {altError && (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-soft p-3 text-sm text-destructive">
                <AlertTriangleIcon className="h-4 w-4 shrink-0" />
                <span>{altError}</span>
              </div>
            )}

            {editAltItem && (
              <div className="flex items-center gap-3 rounded-lg border border-line bg-soft p-2.5">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-line">
                  <Image
                    src={editAltItem.url}
                    alt={editAltItem.altText || editAltItem.filename}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-ink">{editAltItem.filename}</p>
                  <p className="text-[11px] text-muted">{formatBytes(editAltItem.size)}</p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-alt-field">
                Alt Text <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-alt-field"
                type="text"
                value={altTextDraft}
                onChange={(e) => setAltTextDraft(e.target.value)}
                placeholder="Accessible description of the image"
                disabled={savingAlt}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditAltItem(null)}
                disabled={savingAlt}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingAlt}>
                {savingAlt ? "Saving..." : "Save Alt Text"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteItem)} onOpenChange={(open) => !open && setDeleteItem(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Media Asset</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {deleteError ? (
              <div className="rounded-lg border border-line bg-soft p-3 text-sm text-destructive">
                <div className="flex items-center gap-2 font-medium">
                  <AlertTriangleIcon className="h-4 w-4 shrink-0" />
                  <span>Deletion Blocked</span>
                </div>
                <p className="mt-1 text-xs text-muted">{deleteError}</p>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Are you sure you want to permanently delete{" "}
                <span className="font-medium text-ink">{deleteItem?.filename}</span>? This action
                cannot be undone. Deletion is blocked if this asset is currently referenced.
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteItem(null)}
                disabled={deleting}
              >
                {deleteError ? "Close" : "Cancel"}
              </Button>
              {!deleteError && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDeleteSubmit}
                  disabled={deleting}
                  className="flex items-center gap-1.5"
                >
                  {deleting && <Loader2Icon className="h-4 w-4 animate-spin" />}
                  <span>Delete Asset</span>
                </Button>
              )}
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
