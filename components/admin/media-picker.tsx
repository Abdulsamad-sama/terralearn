"use client";

import { useState, useEffect, useId } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getMediaListAction,
  getMediaItemAction,
  getMediaUploadUrlAction,
  finalizeMediaUploadAction,
} from "@/app/(admin)/_legacy/admin/media/actions";
import { MEDIA_LIMITS, isAllowedImageMime, isAllowedDocMime } from "@/lib/validations/media";
import type { MediaType } from "@prisma/client";
import {
  ImageIcon,
  FileTextIcon,
  UploadCloudIcon,
  SearchIcon,
  CheckIcon,
  Loader2Icon,
  XIcon,
  AlertCircleIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type MediaPickerValue = {
  id: string;
  url: string;
  altText: string | null;
  filename: string;
};

export interface MediaPickerProps {
  value?: string | null; // media ID
  onChange?: (media: MediaPickerValue | null) => void;
  type?: MediaType;
  buttonLabel?: string;
  modalTitle?: string;
  className?: string;
  disabled?: boolean;
}

export function MediaPicker({
  value,
  onChange,
  type = "IMAGE",
  buttonLabel = "Select Media",
  modalTitle = "Choose Media",
  className,
  disabled = false,
}: MediaPickerProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"library" | "upload">("library");
  const [selectedMedia, setSelectedMedia] = useState<MediaPickerValue | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(false);

  // Library state
  const [libraryItems, setLibraryItems] = useState<
    Array<{
      id: string;
      type: MediaType;
      filename: string;
      url: string;
      mimeType: string | null;
      size: number | null;
      width: number | null;
      height: number | null;
      altText: string | null;
      createdAt: Date;
    }>
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAltText, setUploadAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputId = useId();

  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (!value) {
      setSelectedMedia(null);
      setLoadingInitial(false);
    } else if (selectedMedia?.id !== value) {
      setLoadingInitial(true);
    }
  }

  // Load initial value if provided
  useEffect(() => {
    if (!value || selectedMedia?.id === value) return;

    let isMounted = true;

    getMediaItemAction(value)
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && res.data) {
          setSelectedMedia(res.data);
        } else {
          setSelectedMedia(null);
        }
      })
      .catch(() => {
        if (isMounted) setSelectedMedia(null);
      })
      .finally(() => {
        if (isMounted) setLoadingInitial(false);
      });

    return () => {
      isMounted = false;
    };
  }, [value, selectedMedia?.id]);

  // Fetch library items when modal is open on library tab
  useEffect(() => {
    if (!open || activeTab !== "library") return;

    let isMounted = true;
    const timeoutId = setTimeout(() => {
      setLoadingLibrary(true);
      setLibraryError(null);

      getMediaListAction({
        type,
        search: searchQuery.trim() || undefined,
        limit: 30,
      })
        .then((res) => {
          if (!isMounted) return;
          if (res.ok) {
            setLibraryItems(res.data.items);
          } else {
            setLibraryError(res.error.message);
          }
        })
        .catch(() => {
          if (isMounted) setLibraryError("Failed to load media assets.");
        })
        .finally(() => {
          if (isMounted) setLoadingLibrary(false);
        });
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [open, activeTab, searchQuery, type]);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectExisting = (item: {
    id: string;
    url: string;
    altText: string | null;
    filename: string;
  }) => {
    const val: MediaPickerValue = {
      id: item.id,
      url: item.url,
      altText: item.altText,
      filename: item.filename,
    };
    setSelectedMedia(val);
    onChange?.(val);
    setOpen(false);
  };

  const handleRemove = () => {
    setSelectedMedia(null);
    onChange?.(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) {
      setUploadFile(null);
      setPreviewUrl(null);
      return;
    }

    // Client-side validation
    if (type === "IMAGE") {
      if (!isAllowedImageMime(file.type)) {
        setUploadError("Only JPEG, PNG, WebP, or GIF image files are allowed.");
        return;
      }
      if (file.size > MEDIA_LIMITS.maxImageSizeBytes) {
        setUploadError("Images cannot exceed 5MB.");
        return;
      }
    } else {
      if (!isAllowedDocMime(file.type)) {
        setUploadError("Only PDF documents are allowed.");
        return;
      }
      if (file.size > MEDIA_LIMITS.maxDocSizeBytes) {
        setUploadError("Documents cannot exceed 10MB.");
        return;
      }
    }

    setUploadFile(file);
    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Please select a file to upload.");
      return;
    }

    if (type === "IMAGE" && !uploadAltText.trim()) {
      setUploadError("Alt text is required for images to maintain accessibility standards.");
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

      // 2. Upload to R2.
      // Strategy: try direct presigned PUT (works in production with R2 CORS configured);
      // fall back to server-side proxy (works in dev / when CORS is not yet configured).
      let uploadOk = false;
      try {
        const directRes = await fetch(uploadUrl, {
          method: "PUT",
          body: uploadFile,
          headers: { "Content-Type": uploadFile.type },
        });
        uploadOk = directRes.ok;
      } catch {
        // Direct PUT blocked (CORS or network) — fall through to proxy
        uploadOk = false;
      }

      if (!uploadOk) {
        // Proxy fallback: server streams the binary to R2
        const proxyForm = new FormData();
        proxyForm.append("file", uploadFile);
        proxyForm.append("key", storageKey);
        proxyForm.append("contentType", uploadFile.type);

        const proxyRes = await fetch("/api/admin/r2-upload-proxy", {
          method: "POST",
          body: proxyForm,
        });

        if (!proxyRes.ok) {
          throw new Error("Failed to upload file to storage.");
        }
      }

      // Read image dimensions if image
      let width: number | undefined;
      let height: number | undefined;
      if (uploadFile.type.startsWith("image/") && previewUrl) {
        try {
          const img = new window.Image();
          img.src = previewUrl;
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
          if (img.naturalWidth) width = img.naturalWidth;
          if (img.naturalHeight) height = img.naturalHeight;
        } catch {
          // Non-critical: continue without dimensions
        }
      }

      // 3. Finalize upload & verify magic bytes
      const finalRes = await finalizeMediaUploadAction({
        storageKey,
        filename: uploadFile.name,
        mimeType: uploadFile.type,
        size: uploadFile.size,
        altText: type === "IMAGE" ? uploadAltText.trim() : null,
        width,
        height,
      });

      if (!finalRes.ok) {
        setUploadError(finalRes.error.message);
        setUploading(false);
        return;
      }

      const newMedia: MediaPickerValue = {
        id: finalRes.data.id,
        url: finalRes.data.url,
        altText: finalRes.data.altText,
        filename: uploadFile.name,
      };

      setSelectedMedia(newMedia);
      onChange?.(newMedia);

      // Reset state & close
      setUploadFile(null);
      setUploadAltText("");
      setPreviewUrl(null);
      setOpen(false);
    } catch (err) {
      console.error("[MediaPicker] Upload error:", err);
      setUploadError("Upload failed. Please check your network and try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      {selectedMedia ? (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-xs">
          {type === "IMAGE" ? (
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-line bg-soft">
              <Image
                src={selectedMedia.url}
                alt={selectedMedia.altText || selectedMedia.filename}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-line bg-soft text-ink">
              <FileTextIcon className="h-6 w-6" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{selectedMedia.filename}</p>
            {selectedMedia.altText ? (
              <p className="truncate text-xs text-muted" title={selectedMedia.altText}>
                Alt: {selectedMedia.altText}
              </p>
            ) : (
              <p className="text-xs text-muted">No alt text specified</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => {
                setActiveTab("library");
                setOpen(true);
              }}
            >
              Change
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              onClick={handleRemove}
              aria-label="Remove media"
            >
              <XIcon className="h-4 w-4 text-muted hover:text-ink" />
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          disabled={disabled || loadingInitial}
          onClick={() => {
            setActiveTab("library");
            setOpen(true);
          }}
          className="flex w-full items-center justify-center gap-2 border-dashed border-line bg-surface py-6 text-sm font-medium text-ink hover:bg-soft"
        >
          {loadingInitial ? (
            <Loader2Icon className="h-4 w-4 animate-spin text-muted" />
          ) : type === "IMAGE" ? (
            <ImageIcon className="h-4 w-4 text-muted" />
          ) : (
            <FileTextIcon className="h-4 w-4 text-muted" />
          )}
          <span>{loadingInitial ? "Loading asset..." : buttonLabel}</span>
        </Button>
      )}

      {/* Media Picker Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{modalTitle}</DialogTitle>
          </DialogHeader>

          {/* Tab Selector */}
          <div className="flex border-b border-line">
            <button
              type="button"
              onClick={() => setActiveTab("library")}
              className={cn(
                "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
                activeTab === "library"
                  ? "border-green text-green"
                  : "border-transparent text-muted hover:text-ink"
              )}
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("upload")}
              className={cn(
                "border-b-2 px-4 py-2 text-sm font-medium transition-colors",
                activeTab === "upload"
                  ? "border-green text-green"
                  : "border-transparent text-muted hover:text-ink"
              )}
            >
              Upload New
            </button>
          </div>

          {/* Library Tab */}
          {activeTab === "library" && (
            <div className="space-y-4 pt-2">
              <div className="relative">
                <SearchIcon className="absolute top-2.5 left-3 h-4 w-4 text-muted" />
                <Input
                  type="search"
                  placeholder="Search media by filename or alt text..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {libraryError && (
                <div className="flex items-center gap-2 rounded-lg border border-line bg-soft p-3 text-sm text-destructive">
                  <AlertCircleIcon className="h-4 w-4 shrink-0" />
                  <span>{libraryError}</span>
                </div>
              )}

              {loadingLibrary ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2Icon className="h-6 w-6 animate-spin text-green" />
                </div>
              ) : libraryItems.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center gap-2 text-center">
                  <p className="text-sm font-medium text-ink">No media assets found</p>
                  <p className="text-xs text-muted">Upload a new asset to use it here.</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab("upload")}
                  >
                    Upload Asset
                  </Button>
                </div>
              ) : (
                <div className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 md:grid-cols-4">
                  {libraryItems.map((item) => {
                    const isSelected = selectedMedia?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectExisting(item)}
                        className={cn(
                          "group relative flex flex-col overflow-hidden rounded-lg border text-left transition-all hover:ring-2 hover:ring-green",
                          isSelected
                            ? "border-green ring-2 ring-green"
                            : "border-line bg-surface"
                        )}
                      >
                        <div className="relative aspect-square w-full bg-soft">
                          {item.type === "IMAGE" ? (
                            <Image
                              src={item.url}
                              alt={item.altText || item.filename}
                              fill
                              sizes="(max-width: 640px) 50vw, 160px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted">
                              <FileTextIcon className="h-8 w-8" />
                            </div>
                          )}

                          {isSelected && (
                            <div className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-green text-paper shadow-xs">
                              <CheckIcon className="h-3.5 w-3.5 stroke-[3]" />
                            </div>
                          )}
                        </div>

                        <div className="p-2">
                          <p className="truncate text-xs font-medium text-ink" title={item.filename}>
                            {item.filename}
                          </p>
                          {item.altText && (
                            <p className="truncate text-[10px] text-muted" title={item.altText}>
                              {item.altText}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Upload Tab */}
          {activeTab === "upload" && (
            <form onSubmit={handleUploadSubmit} className="space-y-4 pt-2">
              {uploadError && (
                <div className="flex items-center gap-2 rounded-lg border border-line bg-soft p-3 text-sm text-destructive">
                  <AlertCircleIcon className="h-4 w-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor={fileInputId}>
                  Select File ({type === "IMAGE" ? "JPEG, PNG, WebP, GIF up to 5MB" : "PDF up to 10MB"})
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    id={fileInputId}
                    type="file"
                    accept={
                      type === "IMAGE"
                        ? "image/jpeg,image/png,image/webp,image/gif"
                        : "application/pdf"
                    }
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                </div>
              </div>

              {previewUrl && (
                <div className="space-y-2">
                  <Label>Image Preview</Label>
                  <div className="relative h-40 w-full overflow-hidden rounded-lg border border-line bg-soft">
                    <Image
                      src={previewUrl}
                      alt="Upload preview"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              )}

              {type === "IMAGE" && (
                <div className="space-y-1.5">
                  <Label htmlFor="upload-alt-text">
                    Alt Text <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="upload-alt-text"
                    type="text"
                    placeholder="Concise description of the image for accessibility"
                    value={uploadAltText}
                    onChange={(e) => setUploadAltText(e.target.value)}
                    disabled={uploading}
                    required
                  />
                  <p className="text-[11px] text-muted">
                    Required for accessibility. Describe the scene or content of the image.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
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
                      <span>Uploading to R2...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloudIcon className="h-4 w-4" />
                      <span>Upload & Select</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
