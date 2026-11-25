import { describe, expect, it, vi } from "vitest";
import type { PayloadRequest } from "payload";
import type { Video } from "@/payload-types";
import {
  shouldAutoFetchThumbnail,
  videoBeforeChange,
  videoBeforeValidate,
} from "@/components/payload/collections/videos";

vi.mock("@/components/payload/video/youtube", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/payload/video/youtube")>();
  return {
    ...actual,
    fetchYouTubeOEmbed: vi.fn().mockResolvedValue({
      title: "Fetched YouTube Title",
      authorName: "TerraLearn",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    }),
  };
});

function makeReq(overrides?: {
  find?: ReturnType<typeof vi.fn>;
  findByID?: ReturnType<typeof vi.fn>;
}): PayloadRequest {
  return {
    payload: {
      find: overrides?.find ?? vi.fn().mockResolvedValue({ docs: [] }),
      findByID: overrides?.findByID ?? vi.fn().mockResolvedValue(null),
    },
  } as unknown as PayloadRequest;
}

function makeVideo(overrides: Partial<Video> = {}): Video {
  return {
    id: 1,
    title: "Existing Video",
    slug: "existing-video",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    providerVideoId: "dQw4w9WgXcQ",
    sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    isShort: false,
    thumbnailStatus: "pending",
    sortOrder: 0,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
    ...overrides,
  };
}

describe("Videos collection hooks", () => {
  describe("isShort matrix in videoBeforeValidate", () => {
    it("marks /shorts/ URLs as isShort = true on create", async () => {
      const req = makeReq();
      const result = await videoBeforeValidate({
        data: {
          title: "Short Video",
          youtubeUrl: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
          isShort: false,
        },
        operation: "create",
        req,
        collection: {} as never,
        context: {},
      });

      expect(result?.isShort).toBe(true);
    });

    it("keeps isShort = true when normal URL has checkbox ticked on create", async () => {
      const req = makeReq();
      const result = await videoBeforeValidate({
        data: {
          title: "Ticked Short",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          isShort: true,
        },
        operation: "create",
        req,
        collection: {} as never,
        context: {},
      });

      expect(result?.isShort).toBe(true);
    });

    it("sets isShort = false when normal URL has checkbox unticked on create", async () => {
      const req = makeReq();
      const result = await videoBeforeValidate({
        data: {
          title: "Normal Video",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          isShort: false,
        },
        operation: "create",
        req,
        collection: {} as never,
        context: {},
      });

      expect(result?.isShort).toBe(false);
    });

    it("leaves admin's isShort choice untouched on later save without a URL change", async () => {
      const req = makeReq();
      const originalDoc = makeVideo({
        youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        providerVideoId: "dQw4w9WgXcQ",
        isShort: false,
      });

      const tickedLater = await videoBeforeValidate({
        data: {
          title: "Updated Title",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          isShort: true,
        },
        operation: "update",
        originalDoc,
        req,
        collection: {} as never,
        context: {},
      });
      expect(tickedLater?.isShort).toBe(true);

      const untickedLater = await videoBeforeValidate({
        data: {
          title: "Updated Title",
          youtubeUrl: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
          isShort: false,
        },
        operation: "update",
        originalDoc: makeVideo({
          youtubeUrl: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
          providerVideoId: "dQw4w9WgXcQ",
          isShort: true,
        }),
        req,
        collection: {} as never,
        context: {},
      });
      expect(untickedLater?.isShort).toBe(false);
    });
  });

  describe("videoBeforeChange", () => {
    it("allows publishing a video without a cover", async () => {
      const result = await videoBeforeChange({
        data: {
          _status: "published",
          providerVideoId: "dQw4w9WgXcQ",
          cover: null,
        },
        operation: "create",
        req: makeReq(),
        collection: {} as never,
        context: {},
      });

      expect(result?._status).toBe("published");
    });
  });

  describe("shouldAutoFetchThumbnail cover-overwrite rule", () => {
    it("keeps a manual cover when video ID changes", async () => {
      const req = makeReq({
        findByID: vi.fn().mockResolvedValue({ id: 55, filename: "custom-cover.jpg" }),
      });

      const shouldFetch = await shouldAutoFetchThumbnail({
        doc: makeVideo({ providerVideoId: "newVideo1234", cover: 55 }),
        previousDoc: makeVideo({ providerVideoId: "dQw4w9WgXcQ", cover: 55 }),
        operation: "update",
        req,
      });

      expect(shouldFetch).toBe(false);
    });

    it("replaces an auto-fetched youtube-thumbnail-* cover when video ID changes", async () => {
      const req = makeReq({
        findByID: vi.fn().mockResolvedValue({ id: 55, filename: "youtube-thumbnail-dQw4w9WgXcQ-123.jpg" }),
      });

      const shouldFetch = await shouldAutoFetchThumbnail({
        doc: makeVideo({ providerVideoId: "newVideo1234", cover: 55 }),
        previousDoc: makeVideo({ providerVideoId: "dQw4w9WgXcQ", cover: 55 }),
        operation: "update",
        req,
      });

      expect(shouldFetch).toBe(true);
    });

    it("fills an empty cover on create or video ID change", async () => {
      const req = makeReq();

      const onCreate = await shouldAutoFetchThumbnail({
        doc: makeVideo({ cover: null }),
        operation: "create",
        req,
      });
      const onUpdate = await shouldAutoFetchThumbnail({
        doc: makeVideo({ providerVideoId: "newVideo1234", cover: null }),
        previousDoc: makeVideo({ providerVideoId: "dQw4w9WgXcQ", cover: null }),
        operation: "update",
        req,
      });

      expect(onCreate).toBe(true);
      expect(onUpdate).toBe(true);
    });

    it("skips auto-fetch when the same save sets a new cover", async () => {
      const req = makeReq();

      const onCreateWithCover = await shouldAutoFetchThumbnail({
        doc: makeVideo({ cover: 77 }),
        operation: "create",
        req,
      });
      const onUpdateWithNewCover = await shouldAutoFetchThumbnail({
        doc: makeVideo({ providerVideoId: "newVideo1234", cover: 88 }),
        previousDoc: makeVideo({ providerVideoId: "dQw4w9WgXcQ", cover: 55 }),
        operation: "update",
        req,
      });

      expect(onCreateWithCover).toBe(false);
      expect(onUpdateWithNewCover).toBe(false);
    });
  });

  describe("slug generator in videoBeforeValidate", () => {
    it("generates ASCII lowercase hyphenated slug and appends collision suffixes (-2, -3)", async () => {
      const taken = new Set(["cafe-rios", "cafe-rios-2"]);
      const find = vi.fn().mockImplementation(async ({ where }) => {
        const equals = where?.and?.[0]?.slug?.equals;
        return { docs: taken.has(equals) ? [{ id: 99 }] : [] };
      });
      const req = makeReq({ find });

      const result = await videoBeforeValidate({
        data: {
          title: "Café & Ríos — Episode 1!",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
        operation: "create",
        req,
        collection: {} as never,
        context: {},
      });

      expect(result?.slug).toBe("cafe-rios-episode-1");

      const takenAll = new Set(["cafe-rios", "cafe-rios-2"]);
      const findCollision = vi.fn().mockImplementation(async ({ where }) => {
        const equals = where?.and?.[0]?.slug?.equals;
        return { docs: takenAll.has(equals) ? [{ id: 99 }] : [] };
      });
      const collisionResult = await videoBeforeValidate({
        data: {
          title: "Café & Ríos",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
        operation: "create",
        req: makeReq({ find: findCollision }),
        collection: {} as never,
        context: {},
      });

      expect(collisionResult?.slug).toBe("cafe-rios-3");
    });

    it("skips reserved slugs when deriving from title", async () => {
      const req = makeReq();
      const result = await videoBeforeValidate({
        data: {
          title: "About",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
        operation: "create",
        req,
        collection: {} as never,
        context: {},
      });

      expect(result?.slug).toBe("about-2");
    });

    it("keeps manual slugs untouched", async () => {
      const req = makeReq();
      const result = await videoBeforeValidate({
        data: {
          title: "Café & Ríos",
          slug: "my-custom-slug",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
        operation: "create",
        req,
        collection: {} as never,
        context: {},
      });

      expect(result?.slug).toBe("my-custom-slug");
    });
  });
});

